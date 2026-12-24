"""Offline fixed-design regression on public recruit-state features, not a live AI.
Requires numpy. No external service, no hidden engine values or live rollout.
"""
import argparse
import gzip
import hashlib
import json
import math
import pathlib
from collections import Counter, defaultdict
import numpy as np

FEATURES = [
    "round", "own_runway", "tier", "board_count", "hand_count", "gold",
    "offer_tier_minus_tavern", "offer_margin_over_weakest_relative",
    "gold_quote", "log_average_board_stats", "shielded_fraction",
    "unique_represented_types",
]
PROFILES = {"balanced","magnetic","tempo","triple","powerLevel","economy","deathrattle"}

def features(row):
    # Only the pre-intervention publicly visible decision snapshot plus
    # selected legal descriptor, never any result/hidden pool/private RNG.
    o = row["decisionFeatures"]["observation"]
    own = o["own"]
    stats = [c["attack"]+c["health"] for c in own["board"]]
    avg = sum(stats)/len(stats)
    a = row["action"]
    tribes = {t for c in own["board"] for t in c["tribes"] if t not in ("all","neutral")}
    return [
        o["public"]["round"], own["health"]+own["armor"], own["tavernTier"],
        len(stats), len(own["hand"]), own["gold"],
        a["tier"]-own["tavernTier"], (a["attack"]+a["health"]-min(stats))/max(1,avg),
        a["quote"], math.log1p(avg), sum(bool(c["divineShield"]) for c in own["board"])/len(stats),
        len(tribes),
    ]

def utility(outcome):
    return max(0,outcome["health"]+outcome["armor"])+10 if outcome["alive"] else 0

def label(row):
    return utility(row["candidate"])-utility(row["baseline"])

def load_report(path):
    raw=pathlib.Path(path).read_bytes()
    payload=gzip.decompress(raw) if path.endswith(".gz") else raw
    return json.loads(payload), hashlib.sha256(payload).hexdigest()

def fit(train):
    x=np.asarray([features(r) for r in train],dtype=float)
    y=np.asarray([label(r) for r in train],dtype=float)
    center=x.mean(axis=0)
    scale=x.std(axis=0)
    scale=np.where(scale<1e-9,1,scale)
    z=(x-center)/scale
    intercept=float(y.mean())
    weights=np.linalg.solve(z.T@z+20*np.eye(len(FEATURES)),z.T@(y-intercept))
    return {"features":FEATURES,"center":center.tolist(),"scale":scale.tolist(),
            "weights":weights.tolist(),"intercept":intercept,"alpha":20,"threshold":2.0}

def predict(model,row):
    z=(np.asarray(features(row))-model["center"])/model["scale"]
    return float(model["intercept"]+z@model["weights"])

def evaluate(model, rows, seeds):
    assert rows
    target=np.asarray([label(r) for r in rows],dtype=float)
    pred=np.asarray([predict(model,r) for r in rows])
    selected=[r for r,p in zip(rows,pred) if p>=model["threshold"]]
    grouped=defaultdict(list)
    for r in selected: grouped[r["seed"]].append(label(r))
    # Equal weighting per preregistered game seed; no selected action=0
    # policy utility in that cluster, not omitted.
    mean_seed=[sum(grouped[s])/len(grouped[s]) if grouped[s] else 0 for s in seeds]
    m=float(np.mean(mean_seed))
    se=float(np.std(mean_seed,ddof=1)/math.sqrt(len(mean_seed)))
    lower=m-1.96*se
    profile_count=Counter(r["profile"] for r in selected)
    profile_mean={p:float(np.mean([label(r) for r in selected if r["profile"]==p])) for p in profile_count}
    alive_delta=sum(int(r["candidate"]["alive"])-int(r["baseline"]["alive"]) for r in selected)
    policy_effect=float(np.mean([label(r) for r in selected])) if selected else None
    stats={"pairs":len(rows),"seed_clusters":len(seeds),"selected":len(selected),"selected_clusters":sum(bool(v) for v in grouped.values()),
           "mse_model":float(np.mean((target-pred)**2)),
           "mse_zero":float(np.mean(target**2)),
           "mse_train_constant":float(np.mean((target-model["intercept"])**2)),
           "selected_utility_mean":policy_effect,"equal_seed_utility_mean":m,
           "equal_seed_utility_ci95":[lower,m+1.96*se],"selected_alive_delta":alive_delta,
           "selected_by_profile":dict(profile_count),"selected_profile_utility":profile_mean}
    stats["gate_pass"]=bool(len(selected)>=30 and set(profile_count)==PROFILES and
        policy_effect is not None and policy_effect>=1 and lower>0 and alive_delta>=0 and
        min(profile_mean.values(),default=-999)>=0 and
        stats["mse_model"]<min(stats["mse_zero"],stats["mse_train_constant"]))
    return stats

def main():
    ap=argparse.ArgumentParser()
    ap.add_argument("report")
    ap.add_argument("--output",required=True)
    ap.add_argument("--validation-model",help="Previously frozen training result; only after dev gate passes.")
    args=ap.parse_args()
    report,raw_hash=load_report(args.report)
    if args.validation_model:
        model_bytes=pathlib.Path(args.validation_model).read_bytes()
        frozen=json.loads(model_bytes)
        if not frozen["dev"]["gate_pass"]:
            raise ValueError("Development gate did not pass; independent validation is sealed")
        if report["startSeed"]!=99850001 or report["seeds"]!=24 or report["completed"]!=24 or report["truncated"]!=0:
            raise ValueError("Unexpected or incomplete independent validation dataset")
        rows=[r for r in report["rows"] if r["status"]=="complete"]
        assert all(99850001<=r["seed"]<=99850024 for r in rows)
        result={"protocol":"fixed-ridge-public-one-action-v1-holdout","numpy_version":np.__version__,
          "source_sha256":raw_hash,"frozen_train_result_sha256":hashlib.sha256(model_bytes).hexdigest(),
          "validation":evaluate(frozen["model"],rows,range(99850001,99850025)),
          "caveat":"Short-horizon utility only; still not a formal production promotion."}
        pathlib.Path(args.output).write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n")
        print(json.dumps(result,indent=2));return
    # Exactly the predeclared development set, not a parameter-search CLI.
    if report["startSeed"]!=99840001 or report["seeds"]!=48 or report["completed"]!=48 or report["truncated"]!=0:
        raise ValueError("Unexpected or incomplete predeclared dataset")
    rows=[r for r in report["rows"] if r["status"]=="complete"]
    assert all(99840001<=r["seed"]<=99840048 for r in rows)
    train=[r for r in rows if r["seed"]<=99840032]
    dev=[r for r in rows if r["seed"]>=99840033]
    model=fit(train)
    result={"protocol":"fixed-ridge-public-one-action-v1","numpy_version":np.__version__,
      "source_sha256":raw_hash,"model":model,"train_range":[99840001,99840032],
      "dev_range":[99840033,99840048],"train":evaluate(model,train,range(99840001,99840033)),
      "dev":evaluate(model,dev,range(99840033,99840049)),
      "caveat":"Survival and remaining Health+Armor utility (10 bonus if alive), at most three combats, not final rank. Dev grouped by seed; no parameter selection or deployment. Independent validation only if fixed dev gate passes."}
    pathlib.Path(args.output).write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n")
    print(json.dumps({k:v for k,v in result.items() if k!="model"},indent=2))

if __name__=="__main__": main()

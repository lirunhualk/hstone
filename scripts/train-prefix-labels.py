"""Fixed, grouped offline ridge on pre-action projection. No live deployment."""
import argparse, hashlib, json, math, pathlib
from collections import Counter, defaultdict
import numpy as np

TRAIN=range(100210001,100210025)
DEV=range(100210025,100210037)
VALID=range(100220001,100220025)
PROFILES={"balanced","magnetic","tempo","triple","powerLevel","economy","deathrattle"}

def load(path):
    raw=pathlib.Path(path).read_bytes()
    return json.loads(raw), hashlib.sha256(raw).hexdigest()

def utility(outcome):
    return max(0,outcome["health"]+outcome["armor"])+10 if outcome["alive"] else 0

def label(row):
    return utility(row["candidate"])-utility(row["baseline"])

def feat(row):
    return row["steps"][0]["features"]

def prepare(report, seeds):
    assert report["startSeed"]==seeds.start and report["seeds"]==len(seeds)
    assert report["completed"]==len(seeds) and report["truncated"]==0
    assert all(r["seed"] in seeds for r in report["rows"])
    assert not any(r["status"]=="failed" for r in report["rows"])
    assert len({(r["seed"],r["seat"],r["round"]) for r in report["rows"]})==len(report["rows"])
    assert all(r["seat"] in range(1,8) and r["round"] in (8,11) for r in report["rows"])
    rows=[r for r in report["rows"] if r["status"]=="complete"]
    assert all(len(feat(r))==len(report["features"]) and len(r["steps"]) in (1,2) for r in rows)
    return rows

def fit(rows, names):
    x=np.asarray([feat(r) for r in rows],dtype=float);y=np.asarray([label(r) for r in rows],dtype=float)
    center=x.mean(axis=0);scale=x.std(axis=0);scale=np.where(scale<1e-9,1,scale)
    z=(x-center)/scale;intercept=float(y.mean())
    weights=np.linalg.solve(z.T@z+40*np.eye(len(names)),z.T@(y-intercept))
    return {"features":names,"center":center.tolist(),"scale":scale.tolist(),"weights":weights.tolist(),"intercept":intercept,"alpha":40,"threshold":2}

def evaluate(model, rows, seeds, considered):
    pred=np.asarray([model["intercept"]+((np.asarray(feat(r))-model["center"])/model["scale"])@model["weights"] for r in rows])
    y=np.asarray([label(r) for r in rows]);selected=[r for r,p in zip(rows,pred) if p>=model["threshold"]]
    grouped=defaultdict(list)
    # Average over all real opportunities, not merely selected ones; no-op rows get zero.
    predicted={(r["seed"],r["seat"],r["round"]):label(r) if p>=model["threshold"] else 0 for r,p in zip(rows,pred)}
    for r in considered:
        if r["seed"] in seeds: grouped[r["seed"]].append(predicted.get((r["seed"],r["seat"],r["round"]),0))
    cluster=np.asarray([np.mean(grouped[s]) if grouped[s] else 0 for s in seeds]);mean=float(cluster.mean());se=float(cluster.std(ddof=1)/math.sqrt(len(seeds)))
    profiles=Counter(r["profile"] for r in selected);profile_means={k:float(np.mean([label(r) for r in selected if r["profile"]==k])) for k in profiles}
    stats={"rows":len(rows),"seeds":len(seeds),"selected":len(selected),"selected_by_profile":dict(profiles),"selected_profile_means":profile_means,
        "selected_mean":float(np.mean([label(r) for r in selected])) if selected else None,"equal_seed_opportunity_mean":mean,
        "approx_ci95":[mean-1.96*se,mean+1.96*se],"selected_alive_delta":sum(int(r["candidate"]["alive"])-int(r["baseline"]["alive"]) for r in selected),
        "mse":float(np.mean((y-pred)**2)),"zero_mse":float(np.mean(y*y)),"train_mean_mse":float(np.mean((y-model["intercept"])**2))}
    stats["gate_pass"]=bool(len(selected)>=30 and set(profiles)==PROFILES and stats["selected_mean"]>=1 and stats["approx_ci95"][0]>0 and
        stats["selected_alive_delta"]>=0 and min(profile_means.values(),default=-999)>=0 and stats["mse"]<min(stats["zero_mse"],stats["train_mean_mse"]))
    return stats

def main():
    p=argparse.ArgumentParser();p.add_argument("report");p.add_argument("--output",required=True);p.add_argument("--model");a=p.parse_args()
    report,sha=load(a.report)
    if a.model:
        prior,model_hash=load(a.model)
        assert prior["dev"]["gate_pass"],"development gate failed; independent validation sealed"
        assert report["sourceSha256"]==prior["sourceSha256"] and report["rules"]==prior["rules"]
        rows=prepare(report,VALID)
        result={"protocol":"public-prefix-labels-v1-validation","datasetSha256":sha,"frozenModelSha256":model_hash,"validation":evaluate(prior["model"],rows,VALID,report["rows"])}
    else:
        rows=prepare(report,range(TRAIN.start,DEV.stop))
        train=[r for r in rows if r["seed"] in TRAIN];dev=[r for r in rows if r["seed"] in DEV]
        model=fit(train,report["features"])
        result={"protocol":"public-prefix-labels-v1","datasetSha256":sha,"sourceSha256":report["sourceSha256"],"rules":report["rules"],
          "train_range":[TRAIN.start,TRAIN.stop-1],"dev_range":[DEV.start,DEV.stop-1],"model":model,"train":evaluate(model,train,TRAIN,report["rows"]),"dev":evaluate(model,dev,DEV,report["rows"])}
    result["caveat"]="At most three combat horizon, only R8/R11, not full-game rank or policy promotion; no parameter search."
    pathlib.Path(a.output).write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n")
    print(json.dumps({k:v for k,v in result.items() if k!="model"},indent=2))
if __name__=="__main__": main()

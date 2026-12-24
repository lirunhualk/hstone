"""Fixed mirrored-seat development gate; no parameter search or promotion."""
import json, math, statistics, hashlib, pathlib, sys
from collections import Counter, defaultdict

if len(sys.argv)!=4:
    raise SystemExit("usage: summarize-ai-resource-rally-lead.py first.json second.json merged.json")
parts=[]
for path in sys.argv[1:3]:
    raw=pathlib.Path(path).read_bytes()
    parts.append((json.loads(raw),hashlib.sha256(raw).hexdigest()))
parts.sort(key=lambda p:p[0]["startSeed"])
a,b=[p[0] for p in parts]
assert a["startSeed"]==99890001 and b["startSeed"]==99890013
assert a["seeds"]==b["seeds"]==12
assert all(a[k]==b[k] for k in ("method","policy","rules","profiles","hashes"))
rows=a["rows"]+b["rows"]
assert [r["seed"] for r in rows]==list(range(99890001,99890025))
profiles=a["profiles"]
assert len(profiles)==8 and len(set(profiles))==7
metrics=defaultdict(list)
by_profile=defaultdict(list)
exposure=Counter()
card_counts=Counter()
complete=0
for row in rows:
    assert [arm["parity"] for arm in row["arms"]]==[0,1]
    if not all(arm["complete"] for arm in row["arms"]): continue
    complete+=2
    places=[arm["placements"] for arm in row["arms"]]
    assert all(sorted(p)==list(range(1,9)) for p in places)
    by_seed=defaultdict(list)
    rank=[];top_4=[];win=[]
    for i,p in enumerate(profiles):
        candidate=places[i%2][i]
        baseline=places[1-i%2][i]
        rank.append(candidate-baseline)
        top_4.append(int(candidate<=4)-int(baseline<=4))
        win.append(int(candidate==1)-int(baseline==1))
        by_seed[p].append(rank[-1])
    for p,values in by_seed.items(): by_profile[p].append(statistics.mean(values))
    for k,v in zip(("rank","top4","win"),(rank,top_4,win)): metrics[k].append(statistics.mean(v))
    for arm in row["arms"]:
        for event in arm["changes"]:
            seat=int(event["playerId"].split("-")[-1])
            assert seat%2==arm["parity"]
            exposure[profiles[seat]]+=1
            card_counts[event["definitionId"]]+=1

def summary(values):
    if not values:return None
    m=statistics.mean(values)
    half=1.96*statistics.stdev(values)/math.sqrt(len(values)) if len(values)>1 else math.inf
    return {"seeds":len(values),"mean":m,"ci95":[m-half,m+half]}
s={k:summary(v) for k,v in metrics.items()}
p={k:summary(v) for k,v in by_profile.items()}
gate=bool(complete==48 and sum(exposure.values())>=30 and len(exposure)==7 and
          s["rank"]["mean"]<=-.05 and s["rank"]["ci95"][1]<0 and
          s["top4"]["mean"]>=0 and s["win"]["mean"]>=0 and
          s["top4"]["ci95"][0]>=-.03 and s["win"]["ci95"][0]>=-.03 and
          all(v["mean"]<=.10 and v["ci95"][1]<=.35 for v in p.values()))
report={**a,"seeds":24,"rows":rows,"completeGames":complete,"truncatedOrUnrankedGames":48-complete,
        "sourceShards":[{"startSeed":x["startSeed"],"sha256":h} for x,h in parts],
        "summary":s,"rankByProfile":p,"actualOrderMoves":sum(exposure.values()),
        "exposureByProfile":dict(exposure),"exposureByCard":dict(card_counts),"devGatePass":gate,
        "scope":"Mixed-lobby within-seed physical seat mirrored arms, 24 independent seed clusters; no live strategy change. Complete real ranks only. Development gate fixed before execution; independent validation required for any deployment."}
pathlib.Path(sys.argv[3]).write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n")
print(json.dumps({k:v for k,v in report.items() if k!="rows"},ensure_ascii=False,indent=2))

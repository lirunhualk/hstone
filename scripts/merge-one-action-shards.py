"""Combine two exact disjoint fresh collection shards without removing any rows."""
import hashlib,json,pathlib,sys
if len(sys.argv)!=4:
    raise SystemExit("Usage: merge-one-action-shards.py first.json second.json output.json")
parts=[]
for p in sys.argv[1:3]:
    raw=pathlib.Path(p).read_bytes()
    parts.append((json.loads(raw),hashlib.sha256(raw).hexdigest()))
parts.sort(key=lambda p:p[0]["startSeed"])
a,b=[p[0] for p in parts]
assert a["startSeed"]==99840001 and b["startSeed"]==99840025
assert all(q["seeds"]==24 and q["completed"]==24 and q["truncated"]==0 for q in (a,b))
assert a["rules"]==b["rules"] and a["scriptSha256"]==b["scriptSha256"]
for q in (a,b):
    assert all(q["startSeed"]<=r["seed"]<q["startSeed"]+q["seeds"] for r in q["rows"])
counts={k:a["counts"].get(k,0)+b["counts"].get(k,0) for k in sorted(a["counts"].keys()|b["counts"].keys())}
x={**a,"startSeed":99840001,"seeds":48,"completed":48,"truncated":0,
   "considered":a["considered"]+b["considered"],"counts":counts,"rows":a["rows"]+b["rows"],
   "sourceShards":[{"startSeed":p[0]["startSeed"],"seeds":24,"rawSha256":p[1]} for p in parts]}
pathlib.Path(sys.argv[3]).write_text(json.dumps(x,ensure_ascii=False,separators=(",",":"))+"\n")

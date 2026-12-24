"""Merge predeclared non-overlapping public-prefix label shards without altering rows."""
import argparse
import hashlib
import json
import pathlib
from collections import Counter

def main():
    p=argparse.ArgumentParser()
    p.add_argument("shards",nargs=3)
    p.add_argument("--output",required=True)
    args=p.parse_args()
    expected=[100210001,100210013,100210025]
    contents=[]
    hashes=[]
    for filename,start in zip(args.shards,expected):
        raw=pathlib.Path(filename).read_bytes()
        hashes.append({"startSeed":start,"sha256":hashlib.sha256(raw).hexdigest()})
        x=json.loads(raw)
        assert x["startSeed"]==start and x["seeds"]==12 and x["completed"]==12 and x["truncated"]==0
        assert all(start<=r["seed"]<start+12 for r in x["rows"])
        assert not any(r["status"]=="failed" for r in x["rows"])
        contents.append(x)
    base=contents[0]
    assert all(all(x[k]==base[k] for k in ("method","policy","rules","features","sourceSha256")) for x in contents)
    rows=[r for x in contents for r in x["rows"]]
    assert len({(r["seed"],r["round"],r["seat"]) for r in rows})==len(rows)
    result={k:v for k,v in base.items() if k!="rows"}
    result.update(seeds=36,completed=36,rows=rows,shards=hashes)
    pathlib.Path(args.output).write_text(json.dumps(result,ensure_ascii=False,separators=(",",":"))+"\n")
    print(json.dumps({"counts":Counter(row["status"] for row in rows),"shards":hashes,"output_sha256":hashlib.sha256(pathlib.Path(args.output).read_bytes()).hexdigest()},indent=2))

if __name__=="__main__":
    main()

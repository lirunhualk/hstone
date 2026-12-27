"""Reassemble the frozen R178 journal and examine a post-hoc candidate
exposure funnel without replaying games or tuning a policy."""
import argparse
import collections
import gzip
import hashlib
import json
from pathlib import Path


def sha(data):
    return hashlib.sha256(data).hexdigest()


def read_archive(path):
    manifest = json.loads(path.read_text())
    raw_parts = []
    expected = 1
    for part in manifest["parts"]:
        packed = (path.parent / part["file"]).read_bytes()
        assert sha(packed) == part["gzipSha256"]
        raw = gzip.decompress(packed)
        assert sha(raw) == part["rawSha256"] and len(raw) == part["rawBytes"]
        assert part["firstRecord"] == expected
        assert len(raw.splitlines()) == part["lastRecord"] - expected + 1
        expected = part["lastRecord"] + 1
        raw_parts.append(raw)
    raw = b"".join(raw_parts)
    assert sha(raw) == manifest["rawSha256"] and len(raw) == manifest["rawBytes"]
    records = [json.loads(line) for line in raw.splitlines()]
    assert len(records) == manifest["records"] and len({r["seed"] for r in records}) == len(records)
    return records


def summarize(games):
    strata = collections.defaultdict(list)
    for game in games:
        seed = game["seed"]
        for row in game["rows"]:
            if row["round"] < 9:
                continue
            purchased = {(p["instanceId"], p["definitionId"]) for p in row["purchases"] if p["kind"] == "minion"}
            for i, window in enumerate(row["windows"]):
                if window["boardSize"] != 7:
                    continue
                following = row["windows"][i + 1] if i + 1 < len(row["windows"]) else None
                buys = row["purchases"][window["purchasesBefore"]:following["purchasesBefore"] if following else len(row["purchases"])]
                refreshes = row["refreshes"][window["refreshesBefore"]:following["refreshesBefore"] if following else len(row["refreshes"])]
                for o in window["offers"]:
                    rep = o["bestReplacement"]
                    if not (o["canBuy"] and not o["excluded"] and o["safeToPlay"] and o["copies"] == 0 and
                            not o["magnetic"] and not o["golden"] and o["currency"] == "gold" and o["rawPlayDamage"] == 0 and
                            rep and rep["gain"] > 0 and not o["certifiedReplacement"] and rep["statsDelta"] > 0 and
                            (o["id"], o["definitionId"]) not in purchased):
                        continue
                    key = (seed, row["seat"], row["round"], o["id"], o["definitionId"], row["profile"])
                    strata["belowMarginUnbought"].append(key)
                    if window["bestMinionId"] is not None:
                        continue
                    strata["noRank"].append(key)
                    if buys:
                        continue
                    strata["noRankNoIntervalBuy"].append(key)
                    if refreshes:
                        strata["noRankRefresh"].append(key)
                    if (window["bestSpellId"] is not None or window["plannedActivationId"] is not None or
                            window["protectedShopId"] is not None or rep["growthLoss"] > 0.000001):
                        continue
                    strata["noRankNoSpellNoActivationPreserveGrowth"].append(key)
                    if refreshes:
                        strata["strictRefresh"].append(key)
                    if not following:
                        strata["strictLastWindow"].append(key)
                    if window["gold"] <= o["cost"] + 1:
                        strata["strictFinalBudget"].append(key)
    return {
        "scope": "post-hoc exposure only; no independent strength or outcome inference; same physical ID and print per seat/round; intervals can contain multiple actions",
        "games": len(games), "phases": sum(g["steps"] for g in games),
        "strata": {
            k: {"observations": len(v), "episodes": len(set(v)), "seatTurns": len({x[:3] for x in v}),
                "games": len({x[0] for x in v}), "profiles": dict(sorted(collections.Counter(x[5] for x in set(v)).items()))}
            for k, v in strata.items()
        },
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("archive", type=Path)
    args = parser.parse_args()
    print(json.dumps(summarize(read_archive(args.archive)), ensure_ascii=False, indent=2))

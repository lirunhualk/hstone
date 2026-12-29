"""Descriptive decomposition of the fixed R197 archive; no simulator/replay."""
import gzip
import hashlib
import json
import sys
from collections import defaultdict

GUIDE = "frostlamp-lantern-guide-v174"
NAV = "frostlamp-night-navigator-v174"
CORE = {GUIDE, NAV}


def read_games(path, report_path):
    raw = gzip.open(path, "rb").read() if path.endswith(".gz") else open(path, "rb").read()
    with open(report_path, encoding="utf-8") as f:
        expected = json.load(f)
    assert hashlib.sha256(raw).hexdigest() == expected["journalSha256"]
    return [json.loads(line) for line in raw.splitlines()]


def describe(games):
    stages = defaultdict(set)
    source_distribution = defaultdict(lambda: {"pulses": 0, "printed": 0, "net": 0, "games": set()})
    casts = set()
    missed_support = {}
    for game in games:
        seed = game["seed"]
        for row in game["rows"]:
            if row["round"] < 9:
                continue
            key = (seed, row["seat"], row["round"], row["profile"])
            for p in row["payouts"]:
                n = len(p["targets"])
                d = source_distribution[(p["kind"], p["golden"], n)]
                d["pulses"] += 1
                d["printed"] += n * (p["attackPerTarget"] + p["healthPerTarget"])
                d["net"] += sum(t["afterAttack"] - t["beforeAttack"] + t["afterHealth"] - t["beforeHealth"]
                                for t in p["targets"] if t["stillOnBoard"])
                d["games"].add(seed)
                if p["kind"] == "navigator":
                    casts.add((*key, p["castOrdinal"]))
            for i, w in enumerate(row["windows"]):
                before = w["before"]
                board = before["board"]
                n = sum(c["neutral"] for c in board)
                nav = any(c["definitionId"] == NAV for c in board)
                if nav:
                    stages["navigatorDecisionWindows"].add((*key, i))
                    if len(board) == 7 and before["hp"] >= 15 and n >= 3:
                        stages["fullHealthyAtLeastThreeNeutrals"].add((*key, i))
                        s = next((s for s in w["spells"] if s["id"] == w["bestSpellId"]), None)
                        if (s and s["safeSimple"] and s["canBuy"] and s["affordable"]
                                and s["currency"] == "gold" and s["cost"] in (1, 2)
                                and s["nativeScore"] is not None and s["actualPrintedNavigatorStats"] >= 24):
                            episode = (*key, s["id"], s["definitionId"])
                            stages["bestAffordableSafeSimpleSpell"].add(episode)
                            if (w["spellPreservesTempo"] and not w["minionCompletesTriple"]
                                    and not w["needsBoardMinion"] and w["plannedActivationId"] is None
                                    and w["minionEfficiency"] is not None and w["spellEfficiency"] is not None
                                    and w["bestMinionId"] is not None):
                                stages["noTempoTripleActivationAndComparableMinion"].add(episode)
                                if w["nativePrefersSpell"]:
                                    stages["nativeAlreadyPrefersSpell"].add(episode)
                                else:
                                    stages["nativeDoesNotPreferSpell"].add(episode)
                                    alternative = (s["nativeScore"] + min(24, s["actualPrintedNavigatorStats"]) * .5) / s["cost"]
                                    if alternative >= w["minionEfficiency"] * .85 and w["spellEfficiency"] < w["minionEfficiency"] * .85:
                                        stages["crossesPredeclaredEfficiency"].add(episode)
                                        idx = w["purchasesBefore"]
                                        limit = row["windows"][i + 1]["purchasesBefore"] if i + 1 < len(row["windows"]) else len(row["purchases"])
                                        next_buy = row["purchases"][idx] if idx < limit else None
                                        if (next_buy and next_buy["kind"] == "minion" and next_buy["instanceId"] == w["bestMinionId"]
                                                and not any(p["kind"] == "tavernSpell" and p["instanceId"] == s["id"]
                                                            and p["definitionId"] == s["definitionId"] for p in row["purchases"])):
                                            stages["actualCompetingPurchaseNoSameSpell"].add(episode)
                                            if next_buy["currency"] == "gold":
                                                stages["actualCompetingGoldPurchaseNoSameSpell"].add(episode)
                for o in w["offers"]:
                    r = o["replacement"]
                    if o["definitionId"] in CORE or not o["neutral"] or not r:
                        continue
                    if not (o["canBuy"] and o["affordable"] and o["currency"] == "gold" and (o["cost"] or 0) > 0
                            and o["safe"] and o["rawDamage"] == 0 and not o["protected"] and not o["golden"]
                            and o["copies"] == 0 and not o["magnetic"] and r["certified"] and r["statsDelta"] >= 0
                            and any(c["id"] == r["soldId"] and not c["neutral"] for c in board)):
                        continue
                    if any(p["kind"] == "minion" and p["instanceId"] == o["id"] and p["definitionId"] == o["definitionId"]
                           for p in row["purchases"]):
                        continue
                    ep = (*key, o["id"], o["definitionId"])
                    missed_support.setdefault(ep, {
                        "seed": seed, "seat": row["seat"], "round": row["round"], "profile": row["profile"],
                        "id": o["id"], "definitionId": o["definitionId"], "gain": r["gain"], "statsDelta": r["statsDelta"],
                        "bestMinionId": w["bestMinionId"], "bestSpellId": w["bestSpellId"],
                        "nativePrefersSpell": w["nativePrefersSpell"], "plannedActivationId": w["plannedActivationId"],
                        "nativeSelectedOffer": w["bestMinionId"] == o["id"],
                        "frozenRemaining": row["frozen"] and any(c["id"] == o["id"] for c in row["afterEndTurn"]["shop"]),
                    })
    names = [
        "navigatorDecisionWindows", "fullHealthyAtLeastThreeNeutrals", "bestAffordableSafeSimpleSpell",
        "noTempoTripleActivationAndComparableMinion", "nativeAlreadyPrefersSpell", "nativeDoesNotPreferSpell",
        "crossesPredeclaredEfficiency", "actualCompetingPurchaseNoSameSpell", "actualCompetingGoldPurchaseNoSameSpell",
    ]
    return {
        "kind": "observed funnel decomposition, no new selection threshold",
        "stages": {name: {"count": len(stages[name]), "games": len({ep[0] for ep in stages[name]}),
                          "profiles": len({ep[3] for ep in stages[name]})} for name in names},
        "sourceGrowthDistribution": [
            {"kind": kind, "golden": golden, "targets": n, "pulses": d["pulses"], "printed": d["printed"],
             "net": d["net"], "games": len(d["games"])} for (kind, golden, n), d in sorted(source_distribution.items())
        ],
        "distinctObservedNavigatorCastOrdinals": len(casts),
        "strictPositiveSupportUnboughtExamples": list(missed_support.values()),
        "promotion": False,
    }


if __name__ == "__main__":
    if len(sys.argv) != 3:
        raise SystemExit("usage: report-ai-neutral-draft-funnel-v174.py ARCHIVE REPORT")
    print(json.dumps(describe(read_games(sys.argv[1], sys.argv[2])), indent=2, ensure_ascii=False))

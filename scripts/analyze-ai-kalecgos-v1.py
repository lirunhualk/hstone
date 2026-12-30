"""Post-hoc description of the frozen R216 raw archive; no games or policy."""
import argparse
import collections
import gzip
import hashlib
import json

CORE = "s15-BGS_041"


def safe_gold(offer):
    return (offer["canBuy"] and offer["affordable"] and
            offer["safeToPlay"] is True and not offer["excluded"] and
            offer["rawPlayDamage"] == 0 and offer["currency"] == "gold")


def analyze(raw):
    games = [json.loads(line) for line in raw.splitlines()]
    assert len({game["seed"] for game in games}) == len(games)
    episodes, lives, bought_bc_sold_core = [], {}, []
    for game in games:
        for row in game["rows"]:
            seed, seat, round_ = game["seed"], row["seat"], row["round"]
            core_offers = collections.defaultdict(list)
            for window in row["windows"]:
                for id_ in window["coreOffers"]:
                    card = next(o for o in window["offers"] if o["id"] == id_)
                    assert card["definitionId"] == CORE
                    core_offers[id_].append((window, card))
            for id_, offers in core_offers.items():
                bought = any(c["instanceId"] == id_ and c["definitionId"] == CORE
                             for c in row["purchases"])
                legal = [(w, o) for w, o in offers if safe_gold(o)]
                dragons = [(w, o) for w, o in legal if len(w["dragonIds"]) >= 3]
                episodes.append({"seed": seed, "seat": seat, "profile": row["profile"],
                                 "round": round_, "id": id_, "bought": bought, "legal": bool(legal),
                                 "legalRankFinite": any(o["rankScore"] is not None for w, o in legal),
                                 "dragon3": [{"dragons": len(w["dragonIds"]), "gold": w["gold"],
                                              "cost": o["cost"], "rank": o["rankScore"],
                                              "nativeReplacement": o["bestReplacement"]}
                                             for w, o in dragons]})
            core_ids = {c["instanceId"] for zone in [row["before"], row["afterActions"],
                                                   row["afterEndTurn"]]
                        for c in zone["board"] if c["definitionId"] == CORE}
            core_ids.update(c["instanceId"] for c in row["sales"] if c["definitionId"] == CORE)
            for id_ in core_ids:
                key = (seed, seat, id_)
                life = lives.setdefault(key, {"seed": seed, "seat": seat,
                                               "profile": row["profile"], "id": id_, "turns": []})
                life["turns"].append({"round": round_,
                                      "beforeBoard": any(c["instanceId"] == id_ for c in row["before"]["board"]),
                                      "afterEndBoard": any(c["instanceId"] == id_ for c in row["afterEndTurn"]["board"]),
                                      "buys": [c for c in row["purchases"] if c["instanceId"] == id_],
                                      "sales": [c for c in row["sales"] if c["instanceId"] == id_],
                                      "watcherPulses": sum(p["watcherId"] == id_ for p in row["pulses"])})
            old_watchers = {c["instanceId"] for c in row["before"]["board"] if c["definitionId"] == CORE}
            actual_sales = [c for c in row["sales"] if c["instanceId"] in old_watchers and c["definitionId"] == CORE]
            if not actual_sales:
                continue
            visible_legal = {(b["id"], b["definitionId"]) for w in row["windows"] if w["watcherIds"]
                             for b in w["battlecries"] for o in w["offers"]
                             if o["id"] == b["id"] and o["definitionId"] == b["definitionId"] and safe_gold(o)}
            for buy in row["purchases"]:
                if (buy["instanceId"], buy["definitionId"]) not in visible_legal:
                    continue
                play = next((p for p in row["plays"] if p["id"] == buy["instanceId"] and
                             p["definitionId"] == buy["definitionId"] and p["triggerCount"] > 0), None)
                if not play or play["boardWatcherIds"]:
                    continue
                bought_bc_sold_core.append({"seed": seed, "seat": seat, "profile": row["profile"],
                                            "round": round_, "actualSaleReceipts": actual_sales,
                                            "actualPhysicalBattlecryPurchase": buy, "actualPlay": play,
                                            "samePhysicalDirectPulses": [p for p in row["pulses"]
                                                                         if p["playedSourceId"] == play["id"]]})
    legal = [e for e in episodes if e["legal"]]
    dragon3 = [e for e in legal if e["dragon3"]]
    return {"rawSha256": hashlib.sha256(raw).hexdigest(), "games": len(games), "coreOfferEpisodes": len(episodes),
            "legalGoldEpisodes": len(legal), "legalGoldGames": len({e["seed"] for e in legal}),
            "legalGoldProfiles": dict(collections.Counter(e["profile"] for e in legal)),
            "legalGoldBought": sum(e["bought"] for e in legal),
            "legalGoldRankFinite": sum(e["legalRankFinite"] for e in legal),
            "dragon3LegalEpisodes": len(dragon3), "dragon3LegalGames": len({e["seed"] for e in dragon3}),
            "dragon3LegalProfiles": dict(collections.Counter(e["profile"] for e in dragon3)),
            "dragon3LegalBought": sum(e["bought"] for e in dragon3),
            "dragon3LegalRankFinite": sum(e["legalRankFinite"] for e in dragon3),
            "dragon3Examples": dragon3, "coreLifetimes": list(lives.values()),
            "boughtBattlecryAfterWatcherAbsentWithNativeSale": bought_bc_sold_core,
            "causalImprovementClaim": False, "promotion": False}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive")
    args = parser.parse_args()
    with gzip.open(args.archive, "rb") as f:
        print(json.dumps(analyze(f.read()), ensure_ascii=False, indent=2))

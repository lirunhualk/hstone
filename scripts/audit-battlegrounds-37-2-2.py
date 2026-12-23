"""Reproducible offline audit ONLY. Does not update the live game pool."""
import argparse
import collections
import hashlib
import json
import pathlib

BUILDS = {
    247416: {
        "zhCN": "5e48186c2e1702b474088958978d560026a6cdc3990f181cab790d42a7727013",
        "enUS": "985542fe002e73efc20cfaec503168d5495a474e83afc75cada8556c5b0d37e0",
    },
    260747: {
        "zhCN": "71623ae5469a21917bec06dbbc5acdfbaf09f6f52a33bfd1bc790deb06909e9c",
        "enUS": "25e1ab24e5f1fb0da3a7a6259401700b6d585b5d6f2522a099d1f8e9ec116eba",
    },
}
DUOS_SPELLS = {"BG31_242", "BG31_243", "BG31_244"}
FIELDS = ("dbfId", "battlegroundsPremiumDbfId", "techLevel", "attack", "health",
          "cost", "race", "races", "battlegroundsAssociatedRaces", "mechanics", "referencedTags", "type", "elite", "isBattlegroundsDuosExclusive", "onlyGoldInGuide", "battlegroundsRelatedCard", "spellSchool")

def digest(value):
    return hashlib.sha256(value).hexdigest()

def structure(card):
    return {key: card[key] for key in FIELDS if key in card}

def load(directory, build, locale):
    raw = (directory / f"cards-{build}-{locale}.json").read_bytes()
    if digest(raw) != BUILDS[build][locale]:
        raise ValueError(f"Unexpected digest: {build}/{locale}")
    rows = json.loads(raw)
    by_id = {card["id"]: card for card in rows}
    if len(by_id) != len(rows):
        raise ValueError("Duplicate CardID")
    return by_id, {card["dbfId"]: card for card in rows}

def classify(card):
    if card.get("isBattlegroundsPoolMinion") is True:
        kind = "minion"
    elif card.get("isBattlegroundsPoolSpell") is True:
        kind = "spell"
    else:
        return None
    if card["id"].startswith("BGDUO") or card["id"] in DUOS_SPELLS or card.get("isBattlegroundsDuosExclusive") is True:
        return f"{kind}:duos"
    if card.get("techLevel") == 7:
        return f"{kind}:tier7"
    if card.get("techLevel") in range(1,7):
        return f"{kind}:ordinary-candidate"
    raise ValueError(f"Unexpected pool tier {card['id']}")

def record(zh, en, zh_dbf, en_dbf):
    if structure(zh) != structure(en) or classify(zh) != classify(en):
        raise ValueError(f"Locale mismatch: {zh['id']}")
    result = {"name": zh["name"], **structure(zh),
              "pool": classify(zh), "textSha256": {loc: digest(card.get("text", "").encode())
                 for loc,card in [("zhCN", zh), ("enUS", en)]}}
    premium = zh.get("battlegroundsPremiumDbfId")
    if premium:
        z, e = zh_dbf[premium], en_dbf[premium]
        if z["id"] != e["id"] or structure(z) != structure(e):
            raise ValueError(f"Premium locale mismatch: {zh['id']}")
        result["golden"] = {"id": z["id"], **structure(z), "textSha256": {
            loc: digest(card.get("text", "").encode()) for loc,card in [("zhCN", z),("enUS", e)]}}
    return result

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory",type=pathlib.Path,help="Four pinned raw HearthstoneJSON files")
    parser.add_argument("--output",type=pathlib.Path,required=True)
    args = parser.parse_args()
    states = {}
    counts = {}
    raw = {}
    for build in BUILDS:
        zh,zdb = load(args.directory,build,"zhCN")
        en,edb = load(args.directory,build,"enUS")
        if set(zh) != set(en):
            raise ValueError("Locales have different CardIDs")
        rows = {cid:record(card,en[cid],zdb,edb) for cid,card in zh.items() if classify(card)}
        if {cid for cid,card in en.items() if classify(card)} != set(rows):
            raise ValueError("Locales have different active flags")
        counts[build] = dict(sorted(collections.Counter(row["pool"] for row in rows.values()).items()))
        states[build] = rows
        raw[build] = zh
    old, new = states[247416], states[260747]
    def ordinary(rows): return {cid:r for cid,r in rows.items() if r["pool"].endswith(":ordinary-candidate")}
    a,b=ordinary(old),ordinary(new)
    additions = {cid:{"card": b[cid], "oldClientPresent": cid in raw[247416]}
                 for cid in sorted(b.keys()-a.keys())}
    removals = {cid:{"card": a[cid], "newClientPresent": cid in raw[260747],
                     "newCategory": new.get(cid,{}).get("pool")}
                for cid in sorted(a.keys()-b.keys())}
    changes = {cid: {key: [a[cid].get(key), b[cid].get(key)]
                  for key in sorted(a[cid].keys()|b[cid].keys()) if a[cid].get(key)!=b[cid].get(key)}
               for cid in sorted(a.keys()&b.keys()) if a[cid]!=b[cid]}
    def kind_counts(ids,records):
        return dict(sorted(collections.Counter(records[cid]["pool"].split(":")[0] for cid in ids).items()))
    out = {"schemaVersion":1, "mode":"audit-only-not-live-pool",
           "effectivePatch":"37.2.2", "sourceBuilds": BUILDS,
           "counts":counts, "added":kind_counts(additions,b), "removed":kind_counts(removals,a),
           "changed":kind_counts(changes,b), "additions":additions,"removals":removals,"changes":changes}
    args.output.write_text(json.dumps(out,ensure_ascii=False,separators=(",",":"))+"\n")
    print(json.dumps({k:out[k] for k in ("counts","added","removed","changed")},ensure_ascii=False))
if __name__ == "__main__":
    main()

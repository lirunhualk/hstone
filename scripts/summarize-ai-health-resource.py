"""Offline independent aggregation, no gameplay calls or seed reruns."""
import json, sys, hashlib, gzip, collections
raw = open(sys.argv[1], "rb").read()
if sys.argv[1].endswith(".gz"):
    raw = gzip.decompress(raw)
run = json.load(open(sys.argv[2]))
assert hashlib.sha256(raw).hexdigest() == run["rawSha256"]
games = [json.loads(line) for line in raw.splitlines()]
assert [g["seed"] for g in games] == list(range(run["range"]["startSeed"],run["range"]["startSeed"]+run["range"]["seeds"]))
assert sum(g["phases"] for g in games) == run["phases"]
assert sum(g["eligible"] for g in games) == run["eligibleGames"]
witness = {"hasty": [], "refresh": []}
paid = collections.Counter()
by_pay = collections.defaultdict(collections.Counter)
profiles = collections.Counter()
rows = 0
for g in games:
    assert len({(r["seat"],r["round"]) for r in g["rows"]}) == len(g["rows"])
    for r in g["rows"]:
        rows += 1
        for p in r["payments"]:
            key = p["kind"] + "/" + p["definitionId"]
            b = by_pay[key]
            b["charges"] += 1
            b["cost"] += p["cost"]
            net = p["healthBefore"]+p["armorBefore"]-p["healthAfter"]-p["armorAfter"]
            b["netDamage"] += net
            b["zeroNetDamage"] += net == 0
            b["lateCharges"] += r["round"] >= run["lateRound"]
            for t in p["targets"]:
                if t["definitionId"] == "s15-BG37_007":
                    b["painTargetEvents"] += 1
                    b["painAttackGain"] += t["attackAfter"]-t["attackBefore"]
                    b["painHealthGain"] += t["healthAfter"]-t["healthBefore"]
            paid[p["kind"]] += 1
        for w in r["windows"]:
            if w["stage"] != "terminal" or r["round"] < run["lateRound"]:
                continue
            if w["strictUnusedHealthRefresh"]:
                witness["refresh"].append((g["seed"],r["seat"],r["profile"],r["round"],w["refresh"]["sourceId"]))
            for offer in w["strictHastyIds"]:
                # Do not classify an offer as unused if its same physical ID is
                # bought in a later actual turn by the same owner.
                if not any(p["instanceId"]==offer for nr in g["rows"] if nr["seat"]==r["seat"] and nr["round"]>=r["round"] for p in nr["purchases"]):
                    witness["hasty"].append((g["seed"],r["seat"],r["profile"],r["round"],offer))
            profiles[r["profile"]] += 1
report = {}
for k, ws in witness.items():
    counts = {"seatTurns":len({(a,b,d) for a,b,c,d,e in ws}), "games":len({a for a,b,c,d,e in ws}),
              "profiles":len({c for a,b,c,d,e in ws}),"physicalLifetimes":len({(a,b,e) for a,b,c,d,e in ws})}
    passed = all(counts[v]>=run["gate"][g] for v,g in [("seatTurns","minSeatTurns"),("games","minGames"),("profiles","minProfiles"),("physicalLifetimes","minPhysicalLifetimes")])
    report[k] = {**counts,"gatePassed":passed,"witnesses":ws}
print(json.dumps({**run,"relevantRows":rows,"paidByKind":dict(paid),"paidByDefinition":by_pay,"strict":report,"terminalProfiles":profiles},ensure_ascii=False,indent=2))

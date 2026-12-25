#!/usr/bin/env python3
"""Label-blind, pinned TavernBench direct-card inventory; never a score.

Run from any directory with a local copy of the three pinned public inputs:
  python scripts/audit-autotavern-compatibility.py /path/to/input-directory
The directory may contain other files, but the script opens only the three
explicitly named/hash-pinned inputs. No network/model or answer is used.
"""
import argparse
import collections
import gzip
import hashlib
import html
import json
from pathlib import Path
import re
import subprocess
import unicodedata

PINS = {
    "prompts.jsonl": "0c9b15d239585a9069b6d8c07bb674db0a0d3e7aa876f84e3452866ff160d590",
    "states.jsonl.gz": "3f8ebeeae90c4a846344dd53672747d30f61b57203f8607d5b6bd55d8a54cdad",
    "cards-pinned.json": "429305fb9dd53e6c5240bf5219a747602e96d7a0e4bbd19a0d65b8b044ed6168",
}
EXPECTED_TABLE = 10833040883741191591
STATIC_KEYWORDS = {
    "TAUNT": "taunt", "DIVINE_SHIELD": "divineShield", "REBORN": "reborn",
    "STEALTH": "stealth", "POISONOUS": "poisonous", "VENOMOUS": "venomous",
    "WINDFURY": "windfury", "CLEAVE": "cleave",
}
REPO = Path(__file__).resolve().parent.parent


def need(condition, message):
    if not condition:
        raise ValueError(message)


def card_table_fingerprint(cards):
    result = 0xcbf29ce484222325
    for c in cards:
        for b in c["id"].encode("utf-8") + b"\x00":
            result = ((result ^ b) * 0x100000001b3) & ((1 << 64) - 1)
    return result


def normalize(text):
    if not isinstance(text, str):
        return None
    # Preserve digits, plus/minus, slashes, words, and brackets/parentheses.
    text = unicodedata.normalize("NFKC", html.unescape(re.sub(r"<[^>]*>", "", text)))
    text = re.sub(r"\s", "", text)
    return re.sub(r"(?<![0-9])[。．.!！,，:：;；]|[。．.!！,，:：;；](?![0-9])", "", text)


def local_rows():
    result = subprocess.run([
        "node", "--experimental-strip-types", "--input-type=module", "-e", """
import {MINION_BY_ID,LIVE_ROSTER_VERSION,minionDefinitionsForSeason} from './lib/game/content.ts';
import {FROSTLAMP_SEASON_ID} from './lib/game/frostlamp-season.ts';
import {registeredTavernSpellDefinitions,tavernSpellDefinitionsForSeason} from './lib/game/tavern-spells.ts';
import {registeredSpellcraftDefinitions} from './lib/game/spellcraft.ts';
const minions=minionDefinitionsForSeason(FROSTLAMP_SEASON_ID,LIVE_ROSTER_VERSION);
const spells=tavernSpellDefinitionsForSeason(FROSTLAMP_SEASON_ID,LIVE_ROSTER_VERSION);
const rows=[];
for(const [kind,registered,current] of [
  ['minion',Object.values(MINION_BY_ID),minions],
  ['tavern_spell',registeredTavernSpellDefinitions(),spells],
  ['generated_spell',registeredSpellcraftDefinitions(),[]],
]){
  // Current definitions take precedence over the history registry for the same local id.
  const active=new Map(current.map(d=>[d.id,d]));
  const merged=new Map(registered.map(d=>[d.id,d]));
  for(const d of current)merged.set(d.id,d);
  for(const d of merged.values()){
    rows.push({kind,active:active.has(d.id),golden:false,printedId:d.cardId,definition:d});
    if(d.goldenCardId)rows.push({kind,active:active.has(d.id),golden:true,printedId:d.goldenCardId,definition:d});
  }
}
console.log(JSON.stringify({version:LIVE_ROSTER_VERSION,season:FROSTLAMP_SEASON_ID,
  activeMinionRows:minions.length,activeSpellRows:spells.length,rows}));
"""], cwd=REPO, check=True, capture_output=True, text=True)
    return json.loads(result.stdout)


def check_card(card, zone, lookup):
    candidates = lookup.get(card["id"], [])
    if card["kind"] == "minion":
        candidates = [c for c in candidates if c["kind"] == "minion"]
    elif card["kind"] == "tavern_spell":
        candidates = [c for c in candidates if c["kind"] == "tavern_spell"]
    elif card["kind"] == "spell":
        candidates = [c for c in candidates if c["kind"] == "generated_spell"]
    else:
        candidates = []
    if not candidates:
        return {"not_in_screen_registry"}, set()
    current = [c for c in candidates if c["active"]]
    if current:
        candidates = current
    if len(candidates) != 1:
        return {"ambiguous_exact_id"}, set()
    c = candidates[0]
    d = c["definition"]
    failures = set()
    notes = set()
    if not c["active"]:
        notes.add("outside_current_roster")
    if d.get("effectSupport", "complete") != "complete":
        failures.add("partial_effect")
    if zone == "shop":
        if not c["active"] or (c["kind"] == "minion" and
                               (d.get("collectible") is False or d["tier"] > 6 or c["golden"])):
            failures.add("not_ordinary_shop_card")
    if c["kind"] == "minion":
        mult = 2 if c["golden"] else 1
        if (card["tier"], card["atk"], card["hp"]) != (d["tier"], d["attack"] * mult, d["health"] * mult):
            failures.add("printed_stats_or_tier")
        races = d.get("tribes")
        if races is None:
            races = [] if d["tribe"] == "neutral" else [d["tribe"]]
        race_names = {"mech": "MECHANICAL"}
        if set(card["races"]) != {race_names.get(x, x.upper()) for x in races if x != "neutral"}:
            failures.add("printed_races")
        if any((k in card["keywords"]) != bool(d.get(field)) for k, field in STATIC_KEYWORDS.items()):
            failures.add("static_keywords")
    elif c["kind"] == "tavern_spell":
        if (card["tier"], card["cost"]) != (d["tier"], d["cost"]) or d.get("purchaseCurrency") == "health":
            failures.add("printed_cost_or_tier")
    text = d.get("goldenDescription") if c["golden"] else d.get("description")
    if normalize(card["text_zh"]) != normalize(text):
        failures.add("printed_text")
    return failures, notes


def inventory(root, local):
    for name, digest in PINS.items():
        need(hashlib.sha256((root / name).read_bytes()).hexdigest() == digest,
             f"wrong pinned bytes: {name}")
    card_db = json.loads((root / "cards-pinned.json").read_bytes())
    cards = card_db["cards"]
    need(len(cards) == 3983 and card_db["meta"]["server_patch"] == "36.6.3", "card version/count")
    need(card_table_fingerprint(cards) == EXPECTED_TABLE, "card table fingerprint")
    need(len({c["id"] for c in cards}) == len(cards), "duplicate card ids")
    lookup = collections.defaultdict(list)
    for r in local["rows"]:
        lookup[r["printedId"]].append(r)
    with (root / "prompts.jsonl").open(encoding="utf-8") as source:
        prompt_rows = [{k: p[k] for k in ("id", "category", "scenario")} for p in map(json.loads, source)]
    prompts = {p["id"]: p for p in prompt_rows}
    need(len(prompt_rows) == len(prompts) == 368, "prompt count/duplicates")
    states = {}
    with gzip.open(root / "states.jsonl.gz", "rt", encoding="utf-8") as source:
        for line in source:
            row = json.loads(line)
            key = row["id"]
            need(key in prompts and key not in states, "state identity")
            # Deliberately ignore every key except id and state(s).
            need(("state" in row) != ("states" in row), "state variant")
            states[key] = [row["state"]] if "state" in row else row["states"]
            need(isinstance(states[key], list) and states[key], "empty state")
    need(len(states) == 288, "state count")

    categories = collections.defaultdict(collections.Counter)
    scenarios = collections.defaultdict(collections.Counter)
    reasons = collections.Counter()
    note_counts = collections.Counter()
    card_occurrence = collections.Counter()
    zone_failures = collections.Counter()
    cfgs = collections.Counter()
    direct_unique_ids = set()
    passing_ids = []
    variants = 0
    for pid, prompt in prompts.items():
        cat = categories[prompt["category"]]
        scenario = scenarios[prompt["scenario"]]
        for counter in (cat, scenario):
            counter["tasks"] += 1
        if pid not in states:
            for counter in (cat, scenario):
                counter["no_state"] += 1
            reasons["no_state"] += 1
            continue
        for counter in (cat, scenario):
            counter["with_state"] += 1
        failed = set()
        notes = set()
        n_direct = 0
        for raw in states[pid]:
            s = json.loads(raw)
            variants += 1
            need(s["card_table"] == EXPECTED_TABLE, f"state card table mismatch: {pid}")
            cfg = s["cfg"]
            cfgs[(cfg["content"], cfg["timewarp_enabled"], cfg["lesser_trinket_turn"], cfg["greater_trinket_turn"])] += 1
            need(len(s["players"]) == 8, f"not 8 seats: {pid}")
            for player in s["players"]:
                if player["powers"]:
                    notes.add("hero_power_state")
                if player["trinkets"]:
                    notes.add("trinkets")
                if player["pending"] or player["scheduled"] or player["effects"] or player["quests"] or player["rewards"]:
                    notes.add("other_persistent_or_pending_state")
                for zone in ("board", "hand", "shop"):
                    for entry in player[zone]:
                        value = entry
                        if zone != "board":
                            if entry["item"] is None:
                                continue
                            need(len(entry["item"]) == 1, f"unexpected entity variant: {pid}")
                            tag, value = next(iter(entry["item"].items()))
                            need(tag in ("Minion", "Spell"), f"unknown entity type: {pid}")
                        index = value["card"]
                        need(isinstance(index, int) and 0 <= index < len(cards), f"invalid direct card: {pid}")
                        card = cards[index]
                        n_direct += 1
                        direct_unique_ids.add(card["id"])
                        errors, extra = check_card(card, zone, lookup)
                        if value.get("attached") or value.get("attachment_data"):
                            notes.add("attachments")
                        if value.get("bonus_kw") or value.get("temp_kw") or value.get("gift_data") or value.get("gained_dr"):
                            notes.add("instance_effect_state")
                        failed.update(errors)
                        notes.update(extra)
                        card_occurrence["total"] += 1
                        if not errors:
                            card_occurrence["direct_print_screen_pass"] += 1
                        for reason in errors:
                            card_occurrence[reason] += 1
                            zone_failures[(zone, reason)] += 1
        if not n_direct:
            failed.add("no_direct_entities")
        for reason in failed:
            reasons[reason] += 1
        for note in notes:
            note_counts[note] += 1
        if failed:
            for counter in (cat, scenario):
                counter["direct_screen_fail"] += 1
        else:
            for counter in (cat, scenario):
                counter["direct_screen_pass"] += 1
            passing_ids.append(pid)
    need(len(categories) == 8 and len(scenarios) == 40, "category/scenario count")
    # No case is certifiably replayable without a verified state/action adapter.
    return {
        "source_commit": "fb61201a557ddd36a411cf44aac51ce4d9b606ce",
        "sha256": PINS,
        "external_card_table_fingerprint": str(EXPECTED_TABLE),
        "external_card_table_size": len(cards),
        "local_version": local["version"], "local_season": local["season"],
        "local_active_minion_rows": local["activeMinionRows"],
        "local_active_spell_rows": local["activeSpellRows"],
        "task_count": len(prompts), "state_task_count": len(states), "state_variants": variants,
        "by_category": {k: dict(sorted(v.items())) for k, v in sorted(categories.items())},
        "by_scenario": {k: dict(sorted(v.items())) for k, v in sorted(scenarios.items())},
        "overlapping_task_rejection_reasons": dict(sorted(reasons.items())),
        "overlapping_task_auxiliary_flags": dict(sorted(note_counts.items())),
        "direct_entity_occurrences": dict(sorted(card_occurrence.items())),
        "direct_unique_card_ids": len(direct_unique_ids),
        "zone_occurrence_rejection_reasons": {f"{zone}:{reason}": count for (zone, reason), count in sorted(zone_failures.items())},
        "external_state_config_counts": [{"content": k[0], "timewarp_enabled": k[1], "lesser_trinket_turn": k[2], "greater_trinket_turn": k[3], "count": v} for k, v in sorted(cfgs.items())],
        "direct_print_screen_pass_ids": sorted(passing_ids),
        "certified_replayable_tasks": 0,
        "scored_tasks": 0,
        "label_accessed": False,
        "warning": "Direct printed-card screen only; no rules, observation, action, randomness or score equivalence certified.",
    }


def self_test():
    need(normalize("<b>战吼：</b> +1/+2。") == "战吼+1/+2", "normalization")
    need(normalize("获得+1/+2") != normalize("获得+1/+3"), "number preserved")
    need(normalize("1.5") != normalize("15"), "decimal preserved")
    need(card_table_fingerprint([{"id": "a"}]) != card_table_fingerprint([{"id": "b"}]), "table identity")
    c = {"id": "BG_TEST", "kind": "minion", "tier": 2, "atk": 2, "hp": 3, "races": ["MECHANICAL"], "keywords": ["TAUNT"], "text_zh": "嘲讽。"}
    d = {"tier": 2, "attack": 2, "health": 3, "tribe": "mech", "taunt": True, "description": "嘲讽"}
    row = {"kind": "minion", "active": True, "golden": False, "definition": d}
    lookup = {"BG_TEST": [row]}
    need(check_card(c, "board", lookup) == (set(), set()), "same")
    need("printed_stats_or_tier" in check_card({**c, "atk": 3}, "board", lookup)[0], "stats")
    need("not_in_screen_registry" in check_card({**c, "id": "OTHER"}, "board", lookup)[0], "no guessed id")
    need("ambiguous_exact_id" in check_card(c, "board", {"BG_TEST": [row, row]})[0], "ambiguity")
    need("not_ordinary_shop_card" in check_card(c, "shop", {"BG_TEST": [{**row, "active": False}]})[0], "shop inactive")
    need("printed_text" in check_card({**c, "text_zh": "复生。"}, "board", lookup)[0], "text")
    need("static_keywords" in check_card({**c, "keywords": []}, "board", lookup)[0], "keywords")
    need("printed_races" in check_card({**c, "races": ["ABERRATION"]}, "board", lookup)[0], "races")
    need("partial_effect" in check_card(c, "board", {"BG_TEST": [{**row, "definition": {**d, "effectSupport": "partial"}}]})[0], "partial")
    need("printed_text" in check_card({**c, "atk": 4, "hp": 6}, "board", {"BG_TEST": [{**row, "golden": True}]})[0], "golden text unknown")
    print("14 synthetic compatibility assertions passed")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", nargs="?", type=Path)
    parser.add_argument("--self-test", action="store_true")
    args = parser.parse_args()
    if args.self_test:
        self_test()
        return
    if args.directory is None:
        parser.error("directory required")
    print(json.dumps(inventory(args.directory, local_rows()), ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()

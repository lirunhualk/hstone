#!/usr/bin/env python3
"""Lossless compaction of byte-identical complete GitHub Actions step mappings.

This deliberately supports the repository's current block layout, not arbitrary YAML.
No merge keys, workflow semantics, step order, or shell commands are rewritten.
Use expand before modifying a compact workflow; compact and verify afterwards.
"""
from __future__ import annotations

import argparse
from collections import Counter
import hashlib
import json
from pathlib import Path
import re
import sys

PREFIX = "      - "
ANCHOR = "hstone_step_"
STEP_KEY = re.compile(r"^[A-Za-z_][A-Za-z0-9_-]*:")
ANCHOR_LINE = re.compile(r"^      - &(" + ANCHOR + r"\d{4})\n$")
ALIAS_LINE = re.compile(r"^      - \*(" + ANCHOR + r"\d{4})\n$")


def decode(raw: bytes) -> str:
    text = raw.decode("utf-8", errors="strict")
    if "\r" in text or not text.endswith("\n"):
        raise ValueError("expected LF-only UTF-8 workflow with a final newline")
    return text


def pieces(raw: bytes) -> list[tuple[bool, str]]:
    """Separate complete six-space step blocks from all untouched text."""
    lines = decode(raw).splitlines(keepends=True)
    output: list[tuple[bool, str]] = []
    index = 0
    in_jobs = False
    in_steps = False
    while index < len(lines):
        line = lines[index]
        if line == "jobs:\n":
            in_jobs = True
            in_steps = False
        elif line.strip() and not line.startswith(" "):
            in_jobs = False
            in_steps = False
        elif in_jobs and line == "    steps:\n":
            in_steps = True
        elif in_steps and line.strip() and len(line) - len(line.lstrip(" ")) < 6:
            in_steps = False
        if in_jobs and in_steps and line.startswith(PREFIX):
            end = index + 1
            while end < len(lines):
                candidate = lines[end]
                if candidate.strip() and len(candidate) - len(candidate.lstrip(" ")) <= 6:
                    break
                end += 1
            output.append((True, "".join(lines[index:end])))
            index = end
        else:
            output.append((False, line))
            index += 1
    if not any(is_step for is_step, _ in output):
        raise ValueError("no supported job steps were found")
    return output


def compact(raw: bytes) -> tuple[bytes, dict[str, int]]:
    ps = pieces(raw)
    for is_step, piece in ps:
        if is_step and not STEP_KEY.match(piece[len(PREFIX):]):
            raise ValueError("expand first; unsupported or already anchored step")
    count = Counter(piece for is_step, piece in ps if is_step)
    anchors: dict[str, str] = {}
    result: list[str] = []
    aliases = 0
    for is_step, piece in ps:
        if not is_step or count[piece] < 2 or len(piece.encode("utf-8")) < 64:
            result.append(piece)
            continue
        if piece in anchors:
            result.append(PREFIX + "*" + anchors[piece] + "\n")
            aliases += 1
            continue
        if len(anchors) >= 9999:
            raise ValueError("too many generated step anchors")
        name = f"{ANCHOR}{len(anchors) + 1:04d}"
        anchors[piece] = name
        result.append(PREFIX + "&" + name + "\n        " + piece[len(PREFIX):])
    compressed = "".join(result).encode("utf-8")
    if expand(compressed) != raw:
        raise ValueError("internal exact-byte inverse failed")
    return compressed, {"steps": sum(count.values()), "unique_steps": len(count), "anchors": len(anchors), "aliases": aliases}


def expand(raw: bytes) -> bytes:
    result: list[str] = []
    anchors: dict[str, str] = {}
    for is_step, piece in pieces(raw):
        if not is_step:
            result.append(piece)
            continue
        first, _, body = piece.partition("\n")
        first += "\n"
        alias = ALIAS_LINE.fullmatch(first)
        anchor = ANCHOR_LINE.fullmatch(first)
        if alias:
            if body or alias[1] not in anchors:
                raise ValueError("unsupported alias body, missing or forward anchor")
            result.append(anchors[alias[1]])
        elif anchor:
            if anchor[1] in anchors or not body.startswith("        ") or not STEP_KEY.match(body[8:]):
                raise ValueError("duplicate anchor or malformed mapping body")
            expanded = PREFIX + body[8:]
            anchors[anchor[1]] = expanded
            result.append(expanded)
        elif STEP_KEY.match(piece[len(PREFIX):]):
            result.append(piece)
        else:
            raise ValueError("unsupported step or foreign YAML anchor")
    return "".join(result).encode("utf-8")


def verify(original: bytes, compressed: bytes) -> dict[str, int | str]:
    if expand(compressed) != original:
        raise ValueError("expanded workflow differs from exact original bytes")
    canonical, stats = compact(original)
    if canonical != compressed:
        raise ValueError("compact workflow is not the deterministic canonical inverse")
    return {
        **stats,
        "original_bytes": len(original), "compact_bytes": len(compressed),
        "original_sha256": hashlib.sha256(original).hexdigest(),
        "compact_sha256": hashlib.sha256(compressed).hexdigest(),
    }


def self_test() -> None:
    # Complete mappings, including literal multiline commands, are exact.
    a = "      - name: Shared\n        run: |\n          echo '${{ github.sha }}'\n          printf '%s\\n' 'literal & / *'\n"
    b = "      - name: Unique\n        run: |\n          echo 'another independent command with a different input'\n"
    header = "name: exact\non:\n  push:\n    branches: [validation]\npermissions:\n  contents: read\njobs:\n"
    def job(name: str, *steps: str) -> str:
        return f"  {name}:\n    runs-on: ubuntu-24.04\n    timeout-minutes: 60\n    steps:\n" + "".join(steps)
    original = (header + job("a", a, b) + job("b", a, b) + job("c", a)).encode()
    compressed, counts = compact(original)
    if counts != {"steps": 5, "unique_steps": 2, "anchors": 2, "aliases": 3}:
        raise AssertionError(counts)
    verify(original, compressed)
    # Every accidental edit to a reused command, alias, or ownership fails closed.
    mutations = [
        compressed.replace(b"echo '${{ github.sha }}'", b"echo 'tampered'", 1),
        compressed.replace(b"*hstone_step_0001", b"*hstone_step_0002", 1),
        compressed.replace(b"*hstone_step_0001", b"*hstone_step_9999", 1),
        compressed.replace(b"&hstone_step_0002", b"&hstone_step_0001", 1),
        compressed.replace(b"      - *hstone_step_0001\n", b"      - *hstone_step_0001\n        run: bypass\n", 1),
    ]
    for index, changed in enumerate(mutations, 1):
        if changed == compressed:
            raise AssertionError("mutation did not actually change bytes")
        try:
            verify(original, changed)
        except ValueError:
            print(f"R306_MUTATION_REJECTED {index}")
        else:
            raise AssertionError(f"mutation {index} unexpectedly accepted")
    try:
        compact(compressed)
    except ValueError:
        print("R306_ALREADY_COMPACT_REJECTED")
    else:
        raise AssertionError("double compaction unexpectedly accepted")
    print("R306_COMPACTION_SELF_TEST_OK", json.dumps(verify(original, compressed), sort_keys=True))


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("mode", choices=("compact", "expand", "verify", "self-test"))
    parser.add_argument("paths", nargs="*", type=Path)
    args = parser.parse_args()
    try:
        if args.mode == "self-test" and not args.paths:
            self_test()
        elif args.mode == "verify" and len(args.paths) == 2:
            print("R306_COMPACTION_VERIFIED", json.dumps(verify(args.paths[0].read_bytes(), args.paths[1].read_bytes()), sort_keys=True))
        elif args.mode in {"compact", "expand"} and len(args.paths) == 2:
            source, target = args.paths
            if source.resolve() == target.resolve():
                raise ValueError("input and output must differ")
            raw = source.read_bytes()
            if args.mode == "compact":
                result, _ = compact(raw)
                stats = verify(raw, result)
                print("R306_COMPACTION_VERIFIED", json.dumps(stats, sort_keys=True))
            else:
                result = expand(raw)
            with target.open("xb") as output:
                output.write(result)
        else:
            parser.error("self-test takes no paths; other modes take input and output (verify: original and compact)")
        return 0
    except (OSError, ValueError) as error:
        print(f"R306_COMPACTION_REJECTED {error}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())

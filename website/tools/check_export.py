"""Check a trial record exported from the site against the bundled data.json and claims.json.

Usage: python3 website/tools/check_export.py <exported.json>   (run from the package folder)
Exit 0 when every field ties back to the data; exit 1 with the reasons otherwise.
"""
import hashlib
import json
import os
import sys

SITE = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
PKG = os.path.dirname(SITE)


def load_data():
    for rel in ("dist/data.json", "public/data.json"):
        path = os.path.join(SITE, rel)
        if os.path.exists(path):
            return json.load(open(path))
    raise SystemExit("no data.json found; run npm run build first")


def check(record, data, claim_ids):
    problems = []
    body = {k: v for k, v in data.items() if k != "data_sha256"}
    digest = hashlib.sha256(json.dumps(body, sort_keys=True).encode()).hexdigest()
    if digest != data["data_sha256"]:
        problems.append("data.json does not match its own sha256")
    if record.get("data_sha256") != data["data_sha256"]:
        problems.append("data_sha256 in the record differs from data.json")
    if record.get("package_version") != data["package_version"]:
        problems.append("package_version differs from data.json")
    ids = record.get("claim_ids") or []
    if not ids or any(i not in claim_ids for i in ids):
        problems.append(f"claim ids {ids} are not all in claims.json")
    method, seed = record.get("method"), record.get("seed")
    if record.get("setting") == "reproduction":
        trial = next((t for t in data.get("reproduction", {}).get(method, []) if t["seed"] == seed), None)
        if trial is None:
            return problems + [f"no reproduction trial for method {method!r} seed {seed!r}"]
        if record.get("released", {}).get("hits") != trial["hits"]:
            problems.append("released hits differ from data.json")
        if record.get("released", {}).get("rejections") != sum(trial["hits"]):
            problems.append("released rejections do not equal the sum of its hits")
        if record.get("test_sets") != len(trial["hits"]) or record.get("n_b") != 40:
            problems.append("test_sets or n_b differs from the reproduction record")
        return problems
    if record.get("setting") != "extension":
        problems.append("setting must be reproduction or extension")
    trial = next((t for t in data["trials"].get(method, []) if t["seed"] == seed), None)
    if trial is None:
        return problems + [f"no trial for method {method!r} seed {seed!r}"]
    for arm in ("released", "table6"):
        if record.get(arm, {}).get("hits") != trial[arm]:
            problems.append(f"{arm} hits differ from data.json")
        if record.get(arm, {}).get("rejections") != sum(trial[arm]):
            problems.append(f"{arm} rejections do not equal the sum of its hits")
    discordant = [i for i, (a, b) in enumerate(zip(trial["released"], trial["table6"])) if a != b]
    if record.get("discordant_indices") != discordant:
        problems.append("discordant_indices differ from the hit vectors")
    n = len(trial["released"])
    if record.get("test_pairs") != n:
        problems.append("test_pairs differs from the hit vector length")
    return problems


def main():
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    record = json.load(open(sys.argv[1]))
    data = load_data()
    claim_ids = {c["id"] for c in json.load(open(os.path.join(PKG, "claims.json")))["claims"]}
    problems = check(record, data, claim_ids)
    for p in problems:
        print("FAIL", p)
    print("export check", "FAIL" if problems else "PASS")
    sys.exit(1 if problems else 0)


if __name__ == "__main__":
    main()

"""Compare every field in dist/data.json back to claims.json and results/. Exit 1 on any difference."""
import hashlib
import json
import os
import sys

PKG = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
DIST = os.path.join(os.path.dirname(__file__), "..", "dist", "data.json")


def main():
    data = json.load(open(DIST))
    claims = {c["id"]: c for c in json.load(open(os.path.join(PKG, "claims.json")))["claims"]}
    problems = []
    for c in data["claims"]:
        src = claims.get(c["id"])
        if not src:
            problems.append(f"claim {c['id']} not in claims.json")
        elif src["text"] != c["text"] or src["display_values"] != c["display_values"]:
            problems.append(f"claim {c['id']} differs from claims.json")
    analysis = json.load(open(os.path.join(PKG, "results", "extension", "analysis.json")))
    for m, fields in data["analysis"].items():
        for k, v in fields.items():
            if analysis[m][k] != v:
                problems.append(f"analysis {m}.{k} differs from results")
    for m, trials in data["trials"].items():
        for gen in ("released", "table6"):
            rows = [json.loads(line) for line in open(os.path.join(PKG, "results", "extension", f"{m}_{gen}_nb20.jsonl")) if line.strip()]
            by_seed = {r["trial_seed"]: r for r in rows}
            if len(by_seed) != len(trials):
                problems.append(f"{m} {gen}: trial count differs")
            for t in trials:
                r = by_seed.get(t["seed"])
                if r is None or r["hits"] != t[gen] or sum(t[gen]) != r["rejections"]:
                    problems.append(f"{m} {gen} seed {t['seed']}: hits differ from results")
        diffs = [(sum(t["released"]) - sum(t["table6"])) / len(t["released"]) for t in trials]
        if abs(sum(diffs) / len(diffs) - analysis[m]["mean_diff"]) > 1e-12:
            problems.append(f"{m}: mean difference recomputed from trials differs from analysis")
        disc = sum(a != b for t in trials for a, b in zip(t["released"], t["table6"]))
        if disc != analysis[m]["discordant_test_pairs"]:
            problems.append(f"{m}: discordant pairs recomputed from trials differ from analysis")
    for m, trials in data.get("reproduction", {}).items():
        rows = [json.loads(line) for line in open(os.path.join(PKG, "results", "dev", f"baseline2_{m}_released_nb40.jsonl")) if line.strip()]
        by_seed = {r["trial_seed"]: r for r in rows}
        if len(by_seed) != len(trials):
            problems.append(f"reproduction {m}: trial count differs")
        for t in trials:
            r = by_seed.get(t["seed"])
            if r is None or r["hits"] != t["hits"] or sum(t["hits"]) != r["rejections"]:
                problems.append(f"reproduction {m} seed {t['seed']}: hits differ from results")
    body = {k: v for k, v in data.items() if k != "data_sha256"}
    if hashlib.sha256(json.dumps(body, sort_keys=True).encode()).hexdigest() != data["data_sha256"]:
        problems.append("data_sha256 does not match the projected body")
    for p in problems:
        print("FAIL", p)
    print("projection check", "FAIL" if problems else "PASS")
    sys.exit(1 if problems else 0)


if __name__ == "__main__":
    main()

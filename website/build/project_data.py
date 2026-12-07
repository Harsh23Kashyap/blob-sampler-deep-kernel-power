"""Write public/data.json from validated results only. Fails if a validation did not pass or its input hash changed."""
import hashlib
import json
import os

PKG = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "data.json")


def sha256(path):
    return hashlib.sha256(open(path, "rb").read()).hexdigest()


CONFIGS = [("mmd_d", "released"), ("mmd_d", "table6"), ("mmd_o", "released"), ("mmd_o", "table6")]
ANALYSIS_KEYS = ("n_pairs", "mean_diff", "ci95", "p_signflip", "discordant_test_pairs", "mean_a", "mean_b", "verdict")


def load_analysis():
    """Summary statistics per method, copied from the validated analysis record."""
    rec = json.load(open(os.path.join(PKG, "results", "extension", "analysis.json")))
    return {m: {k: rec[m][k] for k in ANALYSIS_KEYS} for m in ("mmd_d", "mmd_o")}


def load_trials():
    """Per-trial hit vectors for both samplers, paired by trial seed, from the validated raw JSONL files."""
    out = {}
    for method in ("mmd_d", "mmd_o"):
        arms = {}
        for gen in ("released", "table6"):
            rows = [json.loads(line) for line in open(os.path.join(PKG, "results", "extension", f"{method}_{gen}_nb20.jsonl")) if line.strip()]
            arms[gen] = {r["trial_seed"]: r for r in rows}
        assert arms["released"].keys() == arms["table6"].keys(), f"{method}: arms not paired"
        out[method] = [{"seed": s, "released": arms["released"][s]["hits"], "table6": arms["table6"][s]["hits"]} for s in sorted(arms["released"])]
    return out


def load_reproduction():
    """Per-trial hit vectors at n_b = 40 on the released sampler, from the development baseline files that claim C7 cites."""
    out = {}
    for method in ("mmd_d", "mmd_o"):
        rows = [json.loads(line) for line in open(os.path.join(PKG, "results", "dev", f"baseline2_{method}_released_nb40.jsonl")) if line.strip()]
        out[method] = [{"seed": r["trial_seed"], "hits": r["hits"]} for r in sorted(rows, key=lambda r: r["trial_seed"])]
    return out


def main():
    validations = [f for f in os.listdir(os.path.join(PKG, "results")) if f.endswith("-validation.json")]
    assert validations, "no validation results"
    for name in validations:
        rec = json.load(open(os.path.join(PKG, "results", name)))
        assert rec["passed"] is True, f"{name} did not pass"
        for rel, digest in rec["inputs"].items():
            assert sha256(os.path.join(PKG, rel)) == digest, f"{rel} changed after {name}"
    claims = json.load(open(os.path.join(PKG, "claims.json")))["claims"]
    data = {"schema": 1, "package_version": "1.0.0", "claims": [{k: c[k] for k in ("id", "text", "display_values")} for c in claims]}
    # Package-specific fields, each compared back by build/check_projection.py.
    data["analysis"] = load_analysis()
    data["trials"] = load_trials()
    data["reproduction"] = load_reproduction()
    body = json.dumps(data, sort_keys=True)
    data["data_sha256"] = hashlib.sha256(body.encode()).hexdigest()
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w") as f:
        json.dump(data, f, indent=1)
    print("wrote", os.path.relpath(OUT, PKG))


if __name__ == "__main__":
    main()

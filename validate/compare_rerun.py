"""Compare results/rerun/ with results/extension/ under the PROTOCOL.md rerun tolerance; write results/rerun.json.

Rule (PROTOCOL.md, Rerun tolerance): same machine and torch build, so every per-trial rejection count must match
exactly; in any case the mean paired difference must agree within 0.03 and the verdict must not change.
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from validate_extension import CONFIGS, PKG, endpoint, load  # noqa: E402  (validator, not producer code)


def main():
    orig, _ = load(os.path.join(PKG, "results", "extension"))
    new, _ = load(os.path.join(PKG, "results", "rerun"))
    diffs, j_max = [], 0.0
    for c in CONFIGS:
        if len(orig[c]) != len(new[c]):
            diffs.append(f"{c}: {len(orig[c])} vs {len(new[c])} rows")
        for a, b in zip(orig[c], new[c]):
            for k in ("trial_seed", "rejections", "power", "hits"):
                if a[k] != b[k]:
                    diffs.append(f"{c} trial {a['trial_seed']}: {k} {a[k] if k != 'hits' else 'vector'} vs {b[k] if k != 'hits' else 'vector'}")
            j_max = max(j_max, abs(a["final_J"] - b["final_J"]))
    ends = {}
    for m in ("mmd_d", "mmd_o"):
        e0, e1 = endpoint(orig, m), endpoint(new, m)
        ends[m] = {"original_mean_diff": e0["mean_diff"], "rerun_mean_diff": e1["mean_diff"],
                   "original_verdict": e0["verdict"], "rerun_verdict": e1["verdict"]}
        if abs(e0["mean_diff"] - e1["mean_diff"]) > 0.03:
            diffs.append(f"{m}: mean diff {e0['mean_diff']:.4f} vs {e1['mean_diff']:.4f} exceeds 0.03")
        if e0["verdict"] != e1["verdict"]:
            diffs.append(f"{m}: verdict {e0['verdict']} vs {e1['verdict']}")
    progress = [json.loads(s) for s in open(os.path.join(PKG, "results", "rerun", "progress.jsonl"))]
    rec = {"label": "clean rerun",
           "environment": "same locked venv environment/.venv (uv.lock, no rebuild), python -B, PYTHONDONTWRITEBYTECODE=1, "
                          "XDG_CACHE_HOME and TORCH_HOME set to a fresh temp dir, same Apple M4 Pro",
           "commands": ["cd ../../toolkit && python3 -m prt heavy -- "
                        "./environment/.venv/bin/python -B "
                        "./validate/rerun_clean.py"]
                       + [" ".join(p["cmd"]) for p in progress],
           "compared": [f"results/extension/{c}.jsonl[*].{k}" for c in CONFIGS for k in ("trial_seed", "rejections", "power", "hits")]
                       + ["mmd_d.mean_diff", "mmd_d.verdict", "mmd_o.mean_diff", "mmd_o.verdict"],
           "excluded_fields": ["seconds", "final_J (reported, not in the protocol rule)"],
           "tolerances": {"rejections, power, hits": "exact", "mean_diff": 0.03, "verdict": "exact"},
           "final_J_max_abs_diff": j_max, "endpoints": ends, "configs_returncodes": {p["config"]: p["returncode"] for p in progress},
           "matched": not diffs and all(p["returncode"] == 0 for p in progress), "differences": diffs}
    with open(os.path.join(PKG, "results", "rerun.json"), "x") as f:
        json.dump(rec, f, indent=1)
    print(json.dumps({"matched": rec["matched"], "n_differences": len(diffs), "differences": diffs[:10],
                      "final_J_max_abs_diff": j_max, "endpoints": ends}, indent=1))


if __name__ == "__main__":
    main()

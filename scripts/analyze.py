"""Primary analysis for the sealed run: paired per-trial power difference, released minus Table 6 (MMD-D)."""
import json
import os
import sys

import numpy as np

PKG = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(PKG, "..", "..", "toolkit"))
from prt.integrity import open_new  # noqa: E402


def load(path):
    with open(path) as f:
        return {r["trial_seed"]: r for r in map(json.loads, f)}


def paired(a, b, flips=10000, seed=0):
    seeds = sorted(set(a) & set(b))
    d = np.array([a[s]["power"] - b[s]["power"] for s in seeds])
    rs = np.random.RandomState(seed)
    signs = rs.choice([-1.0, 1.0], size=(flips, d.size))
    null = np.abs((signs * d).mean(1))
    p = (1 + (null >= abs(d.mean())).sum()) / (flips + 1)
    boot = np.array([rs.choice(d, d.size).mean() for _ in range(flips)])
    lo, hi = np.percentile(boot, [2.5, 97.5])
    discordant = sum(int(x != y) for s in seeds for x, y in zip(a[s]["hits"], b[s]["hits"]))
    return {"n_pairs": int(d.size), "mean_diff": float(d.mean()), "sd_diff": float(d.std(ddof=1)),
            "ci95": [float(lo), float(hi)], "p_signflip": float(p), "discordant_test_pairs": discordant,
            "mean_a": float(np.mean([a[s]["power"] for s in seeds])),
            "mean_b": float(np.mean([b[s]["power"] for s in seeds]))}


def verdict(r, margin=0.05, mde=0.10):
    if r["discordant_test_pairs"] < 10:
        return "inconclusive (fewer than 10 discordant test pairs)"
    lo, hi = r["ci95"]
    if lo > 0 and r["p_signflip"] < 0.05:
        return "supported" if r["mean_diff"] >= mde else "supported, below the 0.10 target"
    if -margin < lo and hi < margin:
        return "tie"
    if hi < 0 and r["p_signflip"] < 0.05:
        return "reversed"
    return "inconclusive"


def main(run_dir):
    out = {}
    for m in ("mmd_d", "mmd_o"):
        r = paired(load(os.path.join(run_dir, f"{m}_released_nb20.jsonl")),
                   load(os.path.join(run_dir, f"{m}_table6_nb20.jsonl")))
        r["verdict"] = verdict(r)
        out[m] = r
    with open_new(os.path.join(run_dir, "analysis.json")) as f:
        json.dump(out, f, indent=1)
    print(json.dumps(out, indent=1))


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else os.path.join(PKG, "results", "extension"))

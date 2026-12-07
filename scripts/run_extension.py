"""Sealed extension run: released vs Table 6 Blob-D generator, n_b = 20, 35 paired trials.

Refuses to start if the seal is broken or the output directory exists. One gzip receipt per config.
"""
import os
import sys
import time

PKG = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(PKG, "..", "..", "toolkit"))
from prt.integrity import append_progress, check_seal, run_with_receipt  # noqa: E402

OUT = os.path.join(PKG, "results", "extension")
PY = os.path.join(PKG, "environment", ".venv", "bin", "python")
CONFIGS = [(m, g) for m in ("mmd_d", "mmd_o") for g in ("released", "table6")]
COMMON = ["--n_b", "20", "--trials", "35", "--seed_base", "1000", "--test_sets", "50", "--permutations", "200",
          "--epochs", "1000"]


def require_seal(pkg):
    seal = os.path.join(pkg, "results", "freeze.json")
    if not os.path.exists(seal):
        raise SystemExit("no seal at results/freeze.json")
    changed = check_seal(pkg)
    if changed:
        raise SystemExit("seal broken: " + ", ".join(changed))


def prepare_output(path):
    if os.path.exists(path):
        raise SystemExit(f"{path} exists; results are never overwritten")
    os.makedirs(path)


def main():
    require_seal(PKG)
    prepare_output(OUT)
    progress = os.path.join(OUT, "progress.jsonl")
    for method, gen in CONFIGS:
        name = f"{method}_{gen}_nb20"
        cmd = [PY, os.path.join(PKG, "scripts", "blob_power.py"), "--method", method, "--generator", gen,
               "--out", os.path.join(OUT, name + ".jsonl")] + COMMON
        append_progress(progress, {"config": name, "event": "start", "t": time.time()})
        rec = run_with_receipt(cmd, os.path.join(OUT, name + ".receipt.json.gz"), cwd=PKG, timeout=3600,
                               inputs=[os.path.join(PKG, "src", "dktst.py"), os.path.join(PKG, "scripts", "blob_power.py")])
        append_progress(progress, {"config": name, "event": "end", "returncode": rec["returncode"],
                                   "seconds": rec["seconds"]})
        if rec["returncode"] != 0:
            raise SystemExit(f"{name} failed; receipt kept")


if __name__ == "__main__":
    main()

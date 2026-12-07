"""Clean rerun of the sealed extension into results/rerun/.

Same locked venv (no rebuild), bytecode and caches off, same arguments as scripts/run_extension.py.
Runs the producer only as a subprocess; imports nothing from src/ or scripts/.
"""
import json
import os
import subprocess
import sys
import tempfile
import time

PKG = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(PKG, "results", "rerun")
PY = os.path.join(PKG, "environment", ".venv", "bin", "python")
CONFIGS = [(m, g) for m in ("mmd_d", "mmd_o") for g in ("released", "table6")]
COMMON = ["--n_b", "20", "--trials", "35", "--seed_base", "1000", "--test_sets", "50", "--permutations", "200",
          "--epochs", "1000"]


def main():
    if os.path.exists(OUT):
        raise SystemExit(f"{OUT} exists; never overwritten")
    os.makedirs(OUT)
    cache = tempfile.mkdtemp(prefix="rerun-cache-")
    env = dict(os.environ, PYTHONDONTWRITEBYTECODE="1", PYTHONNOUSERSITE="1", XDG_CACHE_HOME=cache,
               TORCH_HOME=cache, PIP_NO_CACHE_DIR="1")
    log = open(os.path.join(OUT, "progress.jsonl"), "x")
    for method, gen in CONFIGS:
        name = f"{method}_{gen}_nb20"
        cmd = [PY, "-B", os.path.join(PKG, "scripts", "blob_power.py"), "--method", method, "--generator", gen,
               "--out", os.path.join(OUT, name + ".jsonl")] + COMMON
        t0 = time.time()
        rc = subprocess.run(cmd, cwd=PKG, env=env, stdout=subprocess.DEVNULL).returncode
        log.write(json.dumps({"config": name, "cmd": cmd, "returncode": rc, "seconds": round(time.time() - t0, 2)}) + "\n")
        log.flush()
        if rc != 0:
            raise SystemExit(f"{name} failed")


if __name__ == "__main__":
    sys.exit(main())

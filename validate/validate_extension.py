"""Independent validator for the sealed extension (results/extension/).

Built from the raw JSONL outputs, the gzip receipts and PROTOCOL.md only; imports nothing from src/ or scripts/.
Recomputes power per trial, the paired differences, the sign-flip p-value, the bootstrap interval, the
discordant-pair count and the verdict, then compares with results/extension/analysis.json.
Usage: python3 validate/validate_extension.py [--run-dir results/extension] [--out results/extension-validation.json]
"""
import argparse
import copy
import gzip
import hashlib
import json
import os
import random

PKG = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONFIGS = [f"{m}_{g}_nb20" for m in ("mmd_d", "mmd_o") for g in ("released", "table6")]
SEEDS = list(range(1000, 1035))  # PROTOCOL.md: trial seeds 1000 to 1034
TEST_SETS, PERMS, EPOCHS, NB = 50, 200, 1000, 20
TIE, TARGET = 0.05, 0.10


def sha(path):
    return hashlib.sha256(open(path, "rb").read()).hexdigest()


def load(run_dir):
    rows, receipts = {}, {}
    for c in CONFIGS:
        rows[c] = [json.loads(line) for line in open(os.path.join(run_dir, c + ".jsonl")) if line.strip()]
        rp = os.path.join(run_dir, c + ".receipt.json.gz")
        receipts[c] = json.load(gzip.open(rp)) if os.path.exists(rp) else None
    return rows, receipts


def check_config(c, rows, receipt):
    out = []
    method, gen = c.split("_")[0] + "_" + c.split("_")[1], c.split("_")[2]
    out.append(("rows " + c, len(rows) == len(SEEDS), f"{len(rows)} of {len(SEEDS)} rows"))
    seeds = [r.get("trial_seed") for r in rows]
    out.append(("seed order and membership " + c, seeds == SEEDS, "seeds 1000..1034 ascending" if seeds == SEEDS else f"got {seeds}"))
    bad_label = [r["trial_seed"] for r in rows if r.get("method") != method or r.get("generator") != gen
                 or r.get("null") is not False or r.get("n_b") != NB]
    out.append(("labels " + c, not bad_label, f"mislabelled trials {bad_label}" if bad_label else "method, generator, null, n_b match file"))
    bad_cfg = [r["trial_seed"] for r in rows if (r.get("test_sets"), r.get("permutations"), r.get("epochs")) != (TEST_SETS, PERMS, EPOCHS)]
    out.append(("settings " + c, not bad_cfg, f"bad settings {bad_cfg}" if bad_cfg else "50 test sets, 200 permutations, 1000 epochs"))
    bad_cnt = [r["trial_seed"] for r in rows if len(r.get("hits", [])) != TEST_SETS or any(h not in (0, 1) for h in r["hits"])
               or r.get("rejections") != sum(r["hits"]) or abs(r.get("power", -1) - sum(r["hits"]) / TEST_SETS) > 1e-12]
    out.append(("counts " + c, not bad_cnt, f"rejections/power inconsistent with hits in {bad_cnt}" if bad_cnt else "rejections = sum(hits), power = rejections / 50"))
    if receipt is None:
        out.append(("receipt " + c, False, "missing receipt"))
        return out
    lines = [json.loads(s) for s in receipt["stdout"].splitlines() if s.strip().startswith("{")]
    rec = [(d["method"], d["generator"], d["trial_seed"], d["power"], d["final_J"]) for d in lines]
    got = [(r.get("method"), r.get("generator"), r.get("trial_seed"), r.get("power"), r.get("final_J")) for r in rows]
    out.append(("receipt stdout match " + c, rec == got and receipt.get("returncode") == 0,
                "per-trial power and final_J equal the receipt's captured stdout" if rec == got else "JSONL differs from receipt stdout"))
    seal = json.load(open(os.path.join(PKG, "results", "freeze.json")))["files"]
    ins = receipt.get("input_sha256", {})
    ok = all(seal.get(seal_key(p, seal)) == h for p, h in ins.items()) and len(ins) == 2
    out.append(("receipt input hashes vs seal " + c, ok, "src/dktst.py and scripts/blob_power.py hashes equal results/freeze.json"))
    return out


def seal_key(path, seal):
    """Map a receipt input path to its seal key. Receipts record the absolute path at run time, so a moved
    copy of the package matches on the longest path suffix that is a sealed file."""
    if not os.path.isabs(path):
        return path
    parts = path.replace(os.sep, "/").split("/")
    for i in range(len(parts)):
        if "/".join(parts[i:]) in seal:
            return "/".join(parts[i:])
    return os.path.relpath(path, PKG)


def signflip_p(d, n=10000, seed=0):
    rng = random.Random(seed)
    obs = abs(sum(d) / len(d))
    hit = sum(1 for _ in range(n) if abs(sum(x if rng.random() < 0.5 else -x for x in d) / len(d)) >= obs - 1e-12)
    return (hit + 1) / (n + 1)


def boot_ci(d, n=10000, seed=0):
    rng = random.Random(seed)
    m = sorted(sum(rng.choice(d) for _ in d) / len(d) for _ in range(n))
    return [m[int(0.025 * n)], m[int(0.975 * n) - 1]]


def verdict(ci, p, mean):
    if ci[0] > 0 and p < 0.05:
        return "supported" if mean >= TARGET else "supported, below target"
    if ci[1] < 0 and p < 0.05:
        return "reversed"
    if -TIE < ci[0] and ci[1] < TIE:
        return "tie"
    return "inconclusive"


def endpoint(rows, method):
    a, b = rows[f"{method}_released_nb20"], rows[f"{method}_table6_nb20"]
    pa = {r["trial_seed"]: r for r in a}
    pb = {r["trial_seed"]: r for r in b}
    common = sorted(set(pa) & set(pb))
    d = [pa[s]["rejections"] / TEST_SETS - pb[s]["rejections"] / TEST_SETS for s in common]
    disc = sum(x != y for s in common for x, y in zip(pa[s]["hits"], pb[s]["hits"]))
    mean = sum(d) / len(d)
    ci, p = boot_ci(d), signflip_p(d)
    v = verdict(ci, p, mean) if disc >= 10 else "inconclusive"
    return {"n_pairs": len(d), "mean_diff": mean, "ci95": ci, "p_signflip": p, "discordant_test_pairs": disc,
            "mean_a": sum(pa[s]["power"] for s in common) / len(common),
            "mean_b": sum(pb[s]["power"] for s in common) / len(common), "verdict": v}


def validate(rows, receipts, analysis):
    checks = []
    for c in CONFIGS:
        checks += check_config(c, rows[c], receipts[c])
    rec = {}
    for m in ("mmd_d", "mmd_o"):
        e = endpoint(rows, m)
        rec[m] = e
        rep = analysis[m]
        exact = all(rep[k] == e[k] for k in ("n_pairs", "discordant_test_pairs", "verdict")) and \
            all(abs(rep[k] - e[k]) < 1e-9 for k in ("mean_diff", "mean_a", "mean_b"))
        checks.append((f"{m} mean, counts, verdict vs analysis.json", exact,
                       f"recomputed mean {e['mean_diff']:.6f}, discordant {e['discordant_test_pairs']}, verdict {e['verdict']}"))
        # RNG streams differ from the producer, so p and interval are compared within Monte Carlo tolerance.
        mc = abs(rep["p_signflip"] - e["p_signflip"]) < 0.03 and all(abs(x - y) < 0.01 for x, y in zip(rep["ci95"], e["ci95"]))
        checks.append((f"{m} p and 95% interval within Monte Carlo tolerance", mc,
                       f"p {e['p_signflip']:.3f} vs {rep['p_signflip']:.3f}; ci {[round(x, 4) for x in e['ci95']]} vs {[round(x, 4) for x in rep['ci95']]}"))
    return all(ok for _, ok, _ in checks), checks, rec


def corruptions(rows, receipts, analysis):
    tests = []

    def run(name, mutate):
        r = copy.deepcopy(rows)
        mutate(r)
        passed, _, _ = validate(r, receipts, analysis)
        tests.append({"name": name, "rejected": not passed})

    def reorder(r):
        x = r["mmd_d_released_nb20"]; x[3], x[4] = x[4], x[3]

    def score(r):  # consistent change of one trial: hits, rejections and power all edited
        t = r["mmd_d_released_nb20"][5]; i = t["hits"].index(0); t["hits"][i] = 1
        t["rejections"] = sum(t["hits"]); t["power"] = t["rejections"] / TEST_SETS

    def member(r):
        x = r["mmd_d_table6_nb20"]; t = copy.deepcopy(x[-1]); t["trial_seed"] = 1035; x[-1] = t

    def label(r):
        a, b = r["mmd_d_released_nb20"], r["mmd_d_table6_nb20"]
        a[7], b[7] = b[7], a[7]
        a[7]["generator"], b[7]["generator"] = "released", "table6"

    for n, f in [("reorder two trials", reorder), ("score change in one trial (consistent edit)", score),
                 ("membership change: replace trial 1034 with 1035", member),
                 ("label flip: swap one trial between released and table6 arms", label)]:
        run(n, f)
    return tests


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--run-dir", default=os.path.join(PKG, "results", "extension"))
    ap.add_argument("--out", default=os.path.join(PKG, "results", "extension-validation.json"))
    a = ap.parse_args()
    rows, receipts = load(a.run_dir)
    apath = os.path.join(PKG, "results", "extension", "analysis.json")
    analysis = json.load(open(apath))
    passed, checks, rec = validate(rows, receipts, analysis)
    tests = corruptions(rows, receipts, analysis)
    passed = passed and all(t["rejected"] for t in tests)
    inputs = {os.path.relpath(os.path.join(a.run_dir, c + s), PKG): sha(os.path.join(a.run_dir, c + s))
              for c in CONFIGS for s in (".jsonl", ".receipt.json.gz")}
    inputs[os.path.relpath(apath, PKG)] = sha(apath)
    inputs["results/freeze.json"] = sha(os.path.join(PKG, "results", "freeze.json"))
    out = {"validator": "validate/validate_extension.py", "inputs": inputs, "passed": passed,
           "checks": [{"name": n, "ok": ok, "detail": d} for n, ok, d in checks], "corruption_tests": tests,
           "recomputed": {"primary_endpoint": rec["mmd_d"]["mean_diff"], "mmd_d": rec["mmd_d"], "mmd_o": rec["mmd_o"]}}
    with open(a.out, "x") as f:
        json.dump(out, f, indent=1)
    print(json.dumps({"passed": passed, "failed": [n for n, ok, _ in checks if not ok],
                      "corruptions": tests, "primary": rec["mmd_d"]}, indent=1))


if __name__ == "__main__":
    main()

"""Train MMD-D or MMD-O on one Blob pair per trial, then count rejections on fresh test pairs.

Writes one JSONL row per trial to --out, which must not exist yet.
"""
import argparse
import json
import os
import sys
import time

PKG = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(PKG, "src"))
sys.path.insert(0, os.path.join(PKG, "..", "..", "toolkit"))

import torch  # noqa: E402
from dktst import reject, sample_blob, train  # noqa: E402
from prt.integrity import open_new  # noqa: E402


def run(args, out):
    torch.set_num_threads(args.threads)
    for trial in range(args.trials):
        t0 = time.time()
        tseed = args.seed_base + trial
        x, y = sample_blob(args.n_b, 1_000_000 + tseed, args.generator, null=args.null)
        model, params, j = train(args.method, x, y, seed=tseed, epochs=args.epochs)
        hits = []
        for k in range(args.test_sets):
            sseed = 2_000_000 + tseed * 1000 + k
            xt, yt = sample_blob(args.n_b, sseed, args.generator, null=args.null)
            hits.append(reject(args.method, model, params, xt, yt, permutations=args.permutations, seed=sseed))
        row = {"method": args.method, "generator": args.generator, "null": args.null, "n_b": args.n_b,
               "trial_seed": tseed, "epochs": args.epochs, "test_sets": args.test_sets,
               "permutations": args.permutations, "final_J": j, "rejections": sum(hits),
               "power": sum(hits) / len(hits), "hits": hits, "seconds": round(time.time() - t0, 2)}
        out.write(json.dumps(row) + "\n")
        out.flush()
        print(json.dumps({k: row[k] for k in ("method", "generator", "null", "trial_seed", "power", "final_J", "seconds")}))


def parser():
    p = argparse.ArgumentParser()
    p.add_argument("--method", choices=["mmd_d", "mmd_o"], required=True)
    p.add_argument("--generator", choices=["released", "table6"], required=True)
    p.add_argument("--null", action="store_true")
    p.add_argument("--n_b", type=int, default=40)
    p.add_argument("--trials", type=int, default=2)
    p.add_argument("--seed_base", type=int, default=0)
    p.add_argument("--test_sets", type=int, default=50)
    p.add_argument("--permutations", type=int, default=200)
    p.add_argument("--epochs", type=int, default=1000)
    p.add_argument("--threads", type=int, default=4)
    p.add_argument("--out", required=True)
    return p


if __name__ == "__main__":
    a = parser().parse_args()
    with open_new(a.out) as fh:
        run(a, fh)

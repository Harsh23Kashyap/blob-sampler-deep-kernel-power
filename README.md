# Deep-kernel two-sample test power on Blob: a reproduction and a sampler-setting comparison

[Study website](https://harsh23kashyap.github.io/blob-sampler-deep-kernel-power/)

An independent study of "Learning Deep Kernels for Non-Parametric Two-Sample Tests" by Liu, Xu, Lu, Zhang, Gretton and Sutherland (ICML 2020, arXiv 2002.09116v3), using the authors' DK-for-TST code at commit 1c4065e (MIT).

## Paper question

Can a learned deep kernel make an MMD two-sample test more powerful? I first reproduced the Blob result: at n_b = 40 on development seeds, MMD-D rejected on 99 of 100 test sets with the released sampler (Table 4 reports 0.985).

## Study question

The released `sample_blobs_Q` forms z @ L with L the lower Cholesky factor, so its Q blobs have covariance L^T L, while Table 6 states Sigma. For the corner blob that is [[0.0433, -0.0149], [-0.0149, 0.0167]] in the released sampler setting against [[0.03, -0.02], [-0.02, 0.03]] in the Table 6 setting. Does MMD-D test power differ between the two settings?

## Finding

Inconclusive. On 35 paired trials at n_b = 20, MMD-D power in the released sampler setting minus power in the Table 6 setting was -0.017, 95 percent bootstrap interval [-0.058, 0.027], sign-flip p = 0.46. Mean power was 0.438 in the released sampler setting and 0.455 in the Table 6 setting, each over 35 trials of 50 test pairs. The registered target of a 0.10 difference was missed, and the lower end of the interval falls just outside the -0.05 tie margin.

Control: MMD-O (my variant, a Gaussian kernel on inputs with one trained bandwidth) on the same seeds gave +0.017, interval [-0.025, 0.065], p = 0.48, also inconclusive.

## What was done

- Reproduced: at n_b = 40 on development seeds, MMD-D rejected on 99 of 100 test sets with the released sampler (Table 4 reports 0.985). One null kernel rejected 8 of 50 null test sets against a limit of 7 of 50; this is an open discrepancy.
- Extended and measured: the sealed comparison above, 4 configurations of 35 trials each, run once.
- Checked: a separate validator passed 32 of 32 checks and rejected 4 of 4 planted corruptions; a clean rerun matched 140 of 140 trials exactly.
- The website opens on the paper's question, the n_b = 40 reproduction and a per-trial inspector built from the validated raw files; the setting comparison and the corner-blob covariance are in its study section.

## Run it

From this folder, with uv 0.11 or later:

```
cd environment && uv sync -p 3.12 && cd ..
environment/.venv/bin/python -B -m pytest -q tests
environment/.venv/bin/python -B validate/validate_extension.py --out "$(mktemp -d)/validation.json"
```

The extension itself (about 13 minutes on one CPU) is `environment/.venv/bin/python scripts/run_extension.py` followed by `scripts/analyze.py`; the runner refuses to overwrite `results/extension/`, so a new run needs a new run directory. The clean rerun is `validate/rerun_clean.py`.

Site: `cd website && npm ci && npm run build && npm run check`, then `npm run preview` (binds 127.0.0.1).

## Evidence labels

`actual local execution` (runs on this machine), `authored diagnostic` (the covariance comparison), `separately implemented local validation`, `clean rerun`, `unrun`. See CLAIMS.md and claims.json.

## Limits

One sample size (n_b = 20), one dataset (Blob), 35 trials of 50 test pairs; the paper uses 10 trials of 100 test sets. CPU reimplementation in torch 2.8.0, float32, one machine. At n_b = 20 my MMD-O variant had higher power than MMD-D (0.531 against 0.438), the reverse of the paper's ordering. Unrun: the type-I follow-up with 20 null kernels, a rerun on another machine, a novelty search, and the authors' own MMD-O code.

## Licenses and credits

Our code is MIT (LICENSE). DK-for-TST is MIT, Copyright (c) 2021 Feng Liu. See THIRD_PARTY_NOTICES.md and DATA_AND_LICENSES.md.

Built by Harsh Kashyap. An independent study of "Learning Deep Kernels for Non-Parametric Two-Sample Tests"; not affiliated with or endorsed by its authors.

## Running the scripts from this repository

The scripts import one helper module, prt.integrity (file hashes and run receipts), which is included in vendor/prt/. Run them from the repository root with PYTHONPATH=vendor, for example `PYTHONPATH=vendor python3 -B scripts/<script>.py`. Where a command above sets PYTHONPATH=../../toolkit, use PYTHONPATH=vendor instead.

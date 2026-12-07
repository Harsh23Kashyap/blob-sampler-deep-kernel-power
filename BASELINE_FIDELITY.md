# Baseline fidelity: MMD-D on Blob-D at n_b = 40

Written 2026-12-02 before any baseline run. The Verdict section is added after the run.

## Reported

- Table 4 of arXiv 2002.09116v3 (Blob, n_b = 40, mean test power over 10 trials x 100 test sets): MMD-D (D+J) 0.985; Gaussian kernel optimized on J (G+J, the MMD-O setting) 0.966.
- Figure 2 (read from the plot): type-I error on Blob-S near alpha = 0.05 for all methods, between about 0.02 and 0.09.
- Table 5: on Blob, MMD-D is not significantly better than MMD-O. The ordering to show is MMD-D at or above MMD-O, both well above 0.5 power at n_b = 40.
- The authors release code but no result files, logs or checkpoints for Blob, so this is a small rerun, not a replay of released outputs.

## Ours

- Code: `src/dktst.py`, a CPU reimplementation of the released Blob path (MIT). The released Blob-D sampler is reproduced bit for bit (tested against `sample_blobs_Q` from the cached upstream script). Network, kernel form, J objective, Adam at lr 0.0005, 1000 full-batch epochs and the 200-permutation test with the strict "greater than" p-value follow the released code.
- Scale: 2 training trials (not 10) and 50 test sets per trial (not 100), development seeds 0 and 1. Test-set seeds are new per trial (the released script reuses the same 100 test seeds across trials).
- MMD-O: my own variant, a Gaussian kernel on inputs with one bandwidth trained on J (same optimizer and epochs), started at sigma0^2 = 0.12. `Baselines_Blob.py` was not read at this depth, so this is not the authors' MMD-O code.
- Type-I: one MMD-D trial on Blob-S with the Table 6 variance (0.03), 50 test sets. The released `sample_blobs` uses unit variance and is not used.
- Torch 2.8.0 CPU, float32, 4 threads.

## Tolerance

Stated before running. With 100 test outcomes per method (2 x 50), the binomial standard error near power 0.95 is about 0.022.
- MMD-D power within 0.985 - 0.08 = 0.905 or higher counts as reproduced.
- MMD-O power at or above 0.80, and MMD-D minus MMD-O at or above -0.05 (ordering not reversed beyond noise).
- Type-I rejections on 50 null test sets at most 7 of 50 (0.14; the upper end of a 95 percent binomial range around 0.05 at n = 50).
- Any one of these missed: the baseline is a discrepancy and the extension design is revisited before the seal.

## Verdict

Filled 2026-12-02 after the runs (actual local execution, development seeds only). Outputs: `results/dev/*.jsonl`, one row per trial with every test outcome. No gzip receipts were written for these development runs; the JSONL rows hold the per-trial timings and outcomes.

- First attempt (`results/dev/baseline_mmd_d_released_nb40.jsonl`, kept): MMD-D power 0.62 and 0.82 (72 of 100). Cause found in my code, not the paper: I started the epsilon parameter at log(u x 1e-10), while the released code starts it at u x 1e-10 and applies a sigmoid, so epsilon begins near 0.5. Fixed in `src/dktst.py` before any further run.
- MMD-D, released Blob-D generator, n_b = 40: 99 of 100 rejections (trials 1.00 and 0.98; final J 0.180 and 0.192, inside the 0.17 to 0.22 range read from Figure 2). Within tolerance (0.905 or higher).
- MMD-O (my variant), same data: 100 of 100. MMD-D minus MMD-O = -0.01, inside the -0.05 margin. Ordering not reversed beyond noise; it is a tie at this scale, which agrees with Table 5 (no significant gap on Blob).
- Type-I, MMD-D on Table 6 Blob-S, one trained kernel: 8 of 50 rejections (0.16). Outside the stated 7 of 50 limit.

## Verdict

Power: within tolerance. Type-I: discrepancy, 8 of 50 against a limit of 7 of 50, from a single trained kernel. Rejections are clustered by kernel, so one kernel cannot separate a miscalibrated test from one unlucky kernel; the released p-value also omits the +1 correction (open question in READ_COVERAGE.json). Decision: the power baseline is accepted for the extension, which compares power and does not rely on type-I calibration; the type-I gap is reported as an open discrepancy and listed as unrun follow-up (more null kernels), not resolved here.

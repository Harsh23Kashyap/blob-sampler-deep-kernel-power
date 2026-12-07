# Protocol: does the released Blob-D sampler inflate deep-kernel test power?

## Status at registration

UNRUN; locally frozen. Registered 2026-12-02 by the seal in `results/freeze.json`. Only development seeds (trials 0 to 2) have been looked at; see `results/exposure-ledger.md`.

## Question

The released Blob-D sampler in DK-for-TST (commit 1c4065e) gives Q blobs covariance L^T L instead of the Table 6 Sigma. Does MMD-D test power at n_b = 20 change when Q is sampled with the Table 6 covariance?

## Hypothesis

MMD-D power on the released sampler exceeds power on the Table 6 sampler by at least 0.10, because the released Q also differs from P in marginal variance in 8 of 9 blobs. Mechanism check: per-blob empirical covariance of the released sampler matches L^T L and of the Table 6 sampler matches Sigma (`tests/test_dktst.py::test_table6_generator_hits_stated_covariance`, `test_released_generator_differs_from_table6`; both pass before the seal).

## Data

Synthetic Blob-D from `src/dktst.py::sample_blob`. P: 9 blobs N(mu_i, 0.03 I) on a 3 x 3 grid. Q, released: z @ L_i (bit-for-bit equal to upstream `sample_blobs_Q`). Q, Table 6: z @ L_i^T. Both samplers consume the same random stream for a given seed, so pairs differ only in the Q transform.

## Evaluation cohort

Rule fixed now: trial seeds 1000 to 1034 (35 trials), n_b = 20 (180 points per sample). Training pair from RandomState(1000000 + trial seed); test pairs from RandomState(2000000 + trial seed x 1000 + k), k = 0 to 49. The development slice (trial seeds 0 to 2, all n_b) was used before the seal and shares no seed with the cohort. n_b = 20 was chosen after the discriminating-power check: at n_b = 40 both samplers sat at the ceiling on development data (99 of 100 and 98 of 100), so a difference could not be resolved there.

## Methods

MMD-D: 4-layer softplus network (2 to 50 to 50 to 50 to 50), kernel [(1 - eps) exp(-d_feat / sigma0^2 - d_in / sigma^2) + eps exp(-d_in / sigma^2)], J objective with 1e-8 variance floor, Adam lr 0.0005, 1000 full-batch epochs, as in the released code. Test: 200 permutations, p-value = share of permuted statistics strictly above the observed one, reject at p <= 0.05. Each trial trains one kernel per sampler on the paired training data, then scores 50 paired test pairs. Runner: `scripts/run_extension.py` calling `scripts/blob_power.py`; analysis `scripts/analyze.py`.

## Control

The same MMD-D on the Table 6 sampler with identical seeds is the control arm. As a second, kernel-family control, MMD-O (Gaussian kernel on inputs, one bandwidth trained on J, start sigma0^2 = 0.12, same optimizer) runs on both samplers with the same seeds; it is my variant, not the authors' `Baselines_Blob.py`.

## Primary endpoint

Mean over the 35 trials of (MMD-D power on released sampler minus MMD-D power on Table 6 sampler), power = rejections out of 50. Numerical target: at least 0.10.

## Analysis plan

- Independent unit: the trial (one trained kernel per arm). Test outcomes are clustered within a trial, so the 50 test pairs are summarized as one power per trial and arm before any inference.
- Sample size: development pairs at n_b = 20 gave a paired SD of 0.204 (3 pairs). For a minimum detectable effect of 0.10 at two-sided alpha 0.05 and 80 percent power, n = ((1.96 + 0.84) x 0.204 / 0.10)^2 + 2 = 35 pairs. The SD estimate rests on 3 pairs; if the cohort SD is larger, the interval is wider and the verdict may be inconclusive, which is reported as such.
- Method: two-sided sign-flip permutation test on the 35 paired differences (10000 flips, seed 0) and a 95 percent percentile bootstrap interval of the mean (10000 resamples, same RandomState).
- Discordant-pair floor: at least 10 test pairs (of 35 x 50 = 1750) where the two arms disagree; below that the result is inconclusive.
- Equivalence margin for a tie: the 95 percent interval lies inside (-0.05, 0.05).
- Verdicts: supported (interval above 0 and p < 0.05; "below target" if the mean is under 0.10), tie, reversed (interval below 0 and p < 0.05), otherwise inconclusive. The rule is coded in `scripts/analyze.py::verdict`.
- Seeds: torch and numpy seeded per trial from the trial seed; permutation draws seeded from the test seed.

## Secondary measures

- MMD-O paired difference with the same analysis (does the effect depend on the learned kernel).
- Mean power per arm, final J per trial, seconds per trial.
- The paper's ordering at n_b = 20: MMD-D power versus MMD-O power on the released sampler (descriptive only).

## Costs

Estimated 13 minutes of CPU on an Apple M4 Pro (35 trials x 2 samplers x about 8.5 s for MMD-D and about 3 s for MMD-O, from development timings). Run through `python3 -m prt heavy`. No downloads.

## Rerun tolerance

A clean rerun with the same seeds and lockfile should reproduce every per-trial rejection count exactly on the same machine and torch build. On a different machine or BLAS, per-trial power may differ by float32 effects; the mean paired difference must agree within 0.03 and the verdict must not change.

## Failure handling

If a config exits non-zero, the runner stops, keeps the receipt and progress log, and the failure is recorded. Fixes go into AMENDMENT-1.md and a new run directory; `results/extension/` is never overwritten. If the seal check fails, no run starts.

## Validation scope

Validated before the seal: the released sampler equals upstream `sample_blobs_Q` bit for bit; the Table 6 sampler hits Sigma within 0.004 per entry on 3000 points per blob; the MMD-D power baseline at n_b = 40 matches Table 4 within tolerance. Not validated: type-I calibration (8 of 50 on one development kernel, outside the stated limit), the authors' own MMD-O code, the full 10 x 100 protocol, and n_b other than 20 for the primary endpoint.

## Unrun

- The sealed extension: `cd <workspace>/toolkit && python3 -m prt heavy -- ./environment/.venv/bin/python ./scripts/run_extension.py`
- Its analysis: `./environment/.venv/bin/python ./scripts/analyze.py`
- Type-I follow-up with more null kernels (not part of this protocol): `cd <workspace>/toolkit && python3 -m prt heavy -- ./environment/.venv/bin/python ./scripts/blob_power.py --method mmd_d --generator table6 --null --n_b 40 --trials 20 --seed_base 5000 --test_sets 50 --out ./results/typeI/mmd_d_null_nb40.jsonl`
- Novelty search for prior reports of the sampler issue.

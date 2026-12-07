# Findings: does the released Blob-D sampler change deep-kernel test power?

Paper: Liu, Xu, Lu, Zhang, Gretton and Sutherland, "Learning Deep Kernels for Non-Parametric Two-Sample Tests", ICML 2020 (arXiv 2002.09116v3). Code: DK-for-TST at commit 1c4065e (MIT).

## Primary result

Inconclusive. On 35 paired trials at n_b = 20, MMD-D power on the released sampler minus power on the Table 6 sampler was -0.017, 95 percent bootstrap interval [-0.058, 0.027], sign-flip p = 0.46. Mean power was 0.438 on the released sampler and 0.455 on the Table 6 sampler, each the mean over 35 trials of rejections out of 50 test pairs. The two arms disagreed on 451 of 1750 test pairs. The registered target was a difference of at least 0.10. The interval excludes 0.10, but its lower end sits just outside the -0.05 tie margin, so under the sealed rule the result is neither a tie nor a difference (actual local execution).

The setup difference being tested: the released `sample_blobs_Q` forms z @ L with L the lower Cholesky factor, so the Q blobs get covariance L^T L rather than the Sigma stated in Table 6. For the corner blob that is [[0.0433, -0.0149], [-0.0149, 0.0167]] in the code against [[0.03, -0.02], [-0.02, 0.03]] in the table. This is a gap between the code and the table as written. It is not evidence about the paper's method.

## Control

MMD-O (my variant: a Gaussian kernel on inputs, one bandwidth trained on J) on the same seeds: mean difference +0.017, interval [-0.025, 0.065], p = 0.48, 412 of 1750 test pairs discordant, also inconclusive. Mean power 0.531 on the released sampler and 0.514 on the Table 6 sampler.

## Baseline before the extension

On development seeds at n_b = 40, MMD-D rejected on 99 of 100 test sets with the released sampler. Table 4 reports 0.985, and my stated tolerance was 0.905 or higher. My MMD-O variant rejected on 100 of 100.

## What failed

- Type-I check: one MMD-D kernel trained under the null (Table 6 Blob-S) rejected on 8 of 50 null test sets. The limit I set before the run was 7 of 50. One kernel cannot tell a miscalibrated test apart from one unlucky kernel, so this stays an open discrepancy.
- My first MMD-D attempt reached 72 of 100 because I initialized epsilon wrongly. I fixed it before any further run and kept the file.
- The paired SD in the cohort was 0.130, below the 0.204 estimate from 3 development pairs, so the design had more power than planned and still did not resolve the sign.

## Checks on the result

- A separate validator that imports none of the analysis code passed 32 of 32 checks on the raw files and receipts. It recomputed the MMD-D mean difference and the 451 discordant pairs exactly, and it rejected 4 of 4 planted corruptions (separately implemented local validation).
- A clean rerun in the same locked environment reproduced all 140 of 140 trials exactly, and both verdicts held (clean rerun).

## Limits

- One sample size (n_b = 20), one dataset (Blob), 35 trials of 50 test pairs. The paper uses 10 trials of 100 test sets.
- At n_b = 20, MMD-O power (0.531) was above MMD-D power (0.438) on the released sampler, the reverse of the paper's ordering. This is descriptive only, and MMD-O here is my variant, not the authors' baseline code.
- CPU reimplementation in torch 2.8.0, float32, on one machine. No rerun on a different machine or BLAS.
- The released permutation p-value omits the +1 correction, and I kept it that way.

## Unrun

- Type-I follow-up with 20 null kernels: `cd <workspace>/toolkit && python3 -m prt heavy -- ./environment/.venv/bin/python ./scripts/blob_power.py --method mmd_d --generator table6 --null --n_b 40 --trials 20 --seed_base 5000 --test_sets 50 --out ./results/typeI/mmd_d_null_nb40.jsonl`
- A rerun on a different machine or BLAS (protocol tolerance 0.03 on the mean difference).
- A novelty search for earlier reports of the sampler difference.
- The authors' own MMD-O code (`Baselines_Blob.py`), not read.

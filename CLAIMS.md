# Claims

Every sentence and number planned for the site or the email, with its evidence label and source. Machine-readable copy: claims.json.

## C1

On 35 paired trials at n_b = 20, MMD-D power on the released sampler minus power on the Table 6 sampler was -0.017, 95 percent bootstrap interval [-0.058, 0.027], sign-flip p = 0.46.

- Label: actual local execution
- Evidence: results/extension/analysis.json#/mmd_d/mean_diff, results/extension/analysis.json#/mmd_d/ci95, results/extension/analysis.json#/mmd_d/p_signflip, results/extension/analysis.json#/mmd_d/n_pairs
- Display values: 35, 20, -0.017, 95, -0.058, 0.027, 0.46

## C2

Mean power was 0.438 on the released sampler and 0.455 on the Table 6 sampler, each the mean over 35 trials of rejections out of 50 test pairs.

- Label: actual local execution
- Evidence: results/extension/analysis.json#/mmd_d/mean_a, results/extension/analysis.json#/mmd_d/mean_b
- Display values: 0.438, 0.455, 35, 50

## C3

The two arms disagreed on 451 of 1750 test pairs.

- Label: actual local execution
- Evidence: results/extension/analysis.json#/mmd_d/discordant_test_pairs
- Display values: 451, 1750

## C4

The registered target was a difference of at least 0.10; under the sealed rule the result is inconclusive, because the interval excludes 0.10 but its lower end sits just outside the -0.05 tie margin.

- Label: actual local execution
- Evidence: results/extension/analysis.json#/mmd_d/verdict, PROTOCOL.md, results/freeze.json
- Display values: 0.10, -0.05

## C5

The released sample_blobs_Q forms z @ L with L the lower Cholesky factor, so the Q blobs get covariance L^T L rather than the Table 6 Sigma: for the corner blob [[0.0433, -0.0149], [-0.0149, 0.0167]] in the code against [[0.03, -0.02], [-0.02, 0.03]] in the table.

- Label: authored diagnostic
- Evidence: GAP.md, tests/test_dktst.py, src/dktst.py
- Display values: 0.0433, -0.0149, 0.0167, 0.03, -0.02, 6

## C6

MMD-O (my variant) on the same seeds: mean difference +0.017, interval [-0.025, 0.065], p = 0.48, 412 of 1750 test pairs discordant, also inconclusive; mean power 0.531 on the released sampler and 0.514 on the Table 6 sampler.

- Label: actual local execution
- Evidence: results/extension/analysis.json#/mmd_o/mean_diff, results/extension/analysis.json#/mmd_o/ci95, results/extension/analysis.json#/mmd_o/p_signflip, results/extension/analysis.json#/mmd_o/discordant_test_pairs, results/extension/analysis.json#/mmd_o/mean_a, results/extension/analysis.json#/mmd_o/mean_b, results/extension/analysis.json#/mmd_o/verdict
- Display values: +0.017, 0.017, -0.025, 0.065, 0.48, 412, 1750, 0.531, 0.514

## C7

On development seeds at n_b = 40, MMD-D rejected on 99 of 100 test sets with the released sampler, against 0.985 in Table 4 and a stated tolerance of 0.905 or higher; my MMD-O variant rejected on 100 of 100.

- Label: actual local execution
- Evidence: results/dev/baseline2_mmd_d_released_nb40.jsonl, results/dev/baseline2_mmd_o_released_nb40.jsonl, BASELINE_FIDELITY.md
- Display values: 40, 99, 100, 0.985, 4, 0.905

## C8

One MMD-D kernel trained under the null rejected on 8 of 50 null test sets, above the limit of 7 of 50 set before the run; this stays an open discrepancy.

- Label: actual local execution
- Evidence: results/dev/baseline2_mmd_d_null_nb40.jsonl, BASELINE_FIDELITY.md
- Display values: 8, 50, 7

## C9

My first MMD-D attempt reached 72 of 100 because I initialized epsilon wrongly; I fixed it before any further run and kept the file.

- Label: actual local execution
- Evidence: results/dev/baseline_mmd_d_released_nb40.jsonl, BASELINE_FIDELITY.md
- Display values: 72, 100

## C10

The paired SD in the cohort was 0.130, below the 0.204 estimate from 3 development pairs.

- Label: actual local execution
- Evidence: results/extension/analysis.json#/mmd_d/sd_diff, PROTOCOL.md
- Display values: 0.130, 0.204, 3

## C11

A separate validator that imports none of the analysis code passed 32 of 32 checks, recomputed the MMD-D mean difference and the 451 discordant pairs exactly, and rejected 4 of 4 planted corruptions.

- Label: separately implemented local validation
- Evidence: results/extension-validation.json#/passed, validate/validate_extension.py
- Display values: 32, 451, 4

## C12

A clean rerun in the same locked environment reproduced all 140 of 140 trials exactly, and both verdicts held.

- Label: clean rerun
- Evidence: results/rerun.json#/matched, validate/compare_rerun.py
- Display values: 140

## C13

At n_b = 20, MMD-O power (0.531) was above MMD-D power (0.438) on the released sampler, the reverse of the paper's ordering; descriptive only, and MMD-O here is my variant, not the authors' baseline code.

- Label: actual local execution
- Evidence: results/extension/analysis.json#/mmd_o/mean_a, results/extension/analysis.json#/mmd_d/mean_a
- Display values: 20, 0.531, 0.438

## C14

Unrun: a type-I follow-up with 20 null kernels, a rerun on a different machine or BLAS (tolerance 0.03 on the mean difference), a novelty search, and the authors' own MMD-O code.

- Label: unrun
- Evidence: PROTOCOL.md
- Display values: 20, 0.03

## C15

The released Blob-D sampler gives the Q blobs covariance L^T L instead of the Table 6 Sigma, and swapping it for the Table 6 covariance changed MMD-D power by -0.017 (95 percent interval [-0.058, 0.027]), so the difference does not move power by the 0.10 tested for, but a gap of up to about 0.06 either way is not ruled out.

- Label: actual local execution
- Evidence: results/extension/analysis.json#/mmd_d/ci95, SUBSTANCE.md
- Display values: 6, -0.017, 95, -0.058, 0.027, 0.10, 0.06


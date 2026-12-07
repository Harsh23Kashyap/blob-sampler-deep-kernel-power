# Ideas

## Candidates

1. Sampler fidelity: rerun MMD-D and MMD-O on the Table 6 Blob-D (z @ L^T) and on the released sampler (z @ L), paired by seed, at an n_b where power is not at the ceiling. Tests whether the released Blob-D numbers depend on the extra variance difference.
2. Type-I calibration of the released test: run many null kernels on Table 6 Blob-S and compare the strict "greater than" p-value used in the code with the +1-corrected p-value. Tests whether the 8 of 50 development result is kernel noise or a calibration offset.
3. Test-set reuse: the released script scores every trial on the same 100 test seeds. Compare the trial-to-trial spread with shared versus fresh test seeds to see how much of the reported power variance is kernel variance.

## Novelty check

Not searched (quick depth). The closest paper met in the reading is Sutherland et al., "Generative Models and Model Criticism via Optimized MMD" (ICLR 2017), which introduced the optimized-MMD Blob setup; the reading did not show it or the 2020 paper addressing the sampler covariance.

## Chosen hypothesis

Candidate 1. Mechanism: in 8 of 9 blobs, the released sampler's Q has marginal variances 0.043 to 0.053 and 0.0075 to 0.017 instead of 0.03, a second-moment difference along the axes that a kernel can detect in addition to the correlation change. Hypothesis: at n_b = 20, MMD-D power on the released sampler exceeds power on the Table 6 sampler by at least 0.10 (paired over trials). Outcomes that can be told apart: supported (interval above 0, mean at least 0.10), tie (interval inside plus or minus 0.05), reversed (interval below 0), inconclusive otherwise. Mechanism check: the empirical per-blob covariances of each sampler match L^T L and Sigma respectively (unit test `tests/test_dktst.py`).

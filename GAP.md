# Gap analysis

## Demonstrated

Liu et al. (ICML 2020, arXiv 2002.09116v3) show that a deep kernel trained to maximize J = MMD^2 / sigma_H1 gives higher two-sample test power than fixed or bandwidth-tuned Gaussian kernels on several benchmarks. On Blob-D (9 Gaussian blobs on a 3 x 3 grid, where Q differs from P only in the within-blob correlation, Table 6), Table 4 reports MMD-D power 0.985 at n_b = 40 against 0.966 for a Gaussian kernel tuned on J, and Table 5 finds the Blob gap over MMD-O not significant. Figure 2 shows type-I error near alpha = 0.05 on Blob-S. Assumptions: one training pair per trial, 100 fresh test pairs, 10 trials, alpha = 0.05, permutation threshold.

## Reproducible here

The Blob path runs on a CPU laptop. A reimplementation of the released code reproduces MMD-D power at n_b = 40 (99 of 100 rejections on 2 development trials) and the final J range of Figure 2 (BASELINE_FIDELITY.md). Each MMD-D trial takes 13 to 18 seconds at n_b = 40 and 6 to 10 seconds at n_b = 20 on an Apple M4 Pro (measured).

## Weakness

The released Blob-D sampler (`sample_blobs_Q` in `Deep_Kernel_Blob.py`, commit 1c4065e) draws z ~ N(0, I) and forms z @ L_i, with L_i the lower Cholesky factor of Sigma_i. For row vectors that gives covariance L_i^T L_i, not L_i L_i^T = Sigma_i. For the corner blob with Sigma = [[0.03, -0.02], [-0.02, 0.03]] the sampled covariance is [[0.0433, -0.0149], [-0.0149, 0.0167]] (computed exactly; empirical [[0.0426, -0.0142], [-0.0142, 0.0159]] on 4000 points). So in 8 of 9 blobs Q differs from P in the marginal variances as well as the correlation, and the reported Blob-D power is measured on a different distribution pair than Table 6 states. The size of the effect on power is not known; on 3 development pairs at n_b = 20 the released generator gave mean MMD-D power 0.567 against 0.420 for the Table 6 generator, too few pairs to conclude anything. Separately, the released type-I script path uses unit-variance blobs, not the Table 6 Blob-S, and my one-kernel type-I check gave 8 of 50 rejections.

## Prior work

The paper itself does not discuss the sampler. It builds on Sutherland et al., "Generative Models and Model Criticism via Optimized MMD" (ICLR 2017), which I did not read at this depth, so I do not know how that paper samples Blob. No later-work search was run at quick depth, so I do not know whether anyone has reported this sampler issue.

## Outcomes

- Useful: the paired power difference (released minus Table 6) at n_b = 20 is positive with a 95 percent interval above 0 and a mean of at least 0.10; that would mean the released numbers overstate Blob-D power relative to the stated benchmark.
- Tie: the 95 percent interval of the difference sits inside plus or minus 0.05; the sampler issue then does not change the power claim at this scale.
- Failure or inconclusive: an interval that crosses 0 and is wider than the tie band, or fewer than 10 discordant test pairs.

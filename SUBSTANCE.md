# Substance

## What an expert learns

The released Blob-D sampler gives the Q blobs covariance L^T L instead of the Table 6 Sigma, and on 35 paired trials at n_b = 20 swapping it for the Table 6 covariance changed MMD-D power by -0.017 (95 percent interval [-0.058, 0.027]), so the code and table difference does not move power by the 0.10 I tested for, but a gap of up to about 0.06 either way is not ruled out.

## Strongest objection

One sample size, one dataset and my own CPU reimplementation: at n_b = 20 my MMD-O variant beat MMD-D (0.531 against 0.438), the reverse of the paper's ordering, so the training setup may differ from the authors' in a way that also changes how sensitive power is to the sampler, and one null kernel already rejected 8 of 50 against a limit of 7.

## Auditor verdict

Accept. All 15 claims in claims.json trace to existing evidence, and all 21 JSON pointers resolve and match the claim text after rounding (for example mean_diff -0.016571 to -0.017, ci95 [-0.0583, 0.0269] to [-0.058, 0.027]). The development counts behind C7 and C9 recount from the raw JSONL as 99 of 100, 100 of 100 and 72 of 100. The C5 covariance recomputes by hand from the Table 6 Sigma as L^T L = [[0.0433, -0.0149], [-0.0149, 0.0167]]. The result is inconclusive, but that is stated plainly, the control is reported beside it and the open type-I discrepancy (8 of 50) is disclosed, so the package is not thin. Rechecked after the first-screen relaunch: claims unchanged, the site's first screen leads with the C7 reproduction and the sampler comparison is framed as two settings in the extension section.

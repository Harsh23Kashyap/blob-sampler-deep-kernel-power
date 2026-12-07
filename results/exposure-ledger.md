# Exposure ledger

Every look at data before the seal. Development seeds: trial seeds 0 to 2 (training pairs from RandomState(1000000 + seed), test pairs from 2000000 + seed x 1000 + k). The sealed cohort uses trial seeds 1000 to 1034, which share no seed with these.

| When (2026-12-02) | File | What was looked at | Seeds |
|---|---|---|---|
| before seal | results/dev/baseline_mmd_d_released_nb40.jsonl | MMD-D power, n_b 40, released generator (epsilon init bug) | trials 0, 1 |
| before seal | results/dev/baseline2_mmd_d_released_nb40.jsonl | MMD-D power, n_b 40, released | trials 0, 1 |
| before seal | results/dev/baseline2_mmd_o_released_nb40.jsonl | MMD-O power, n_b 40, released | trials 0, 1 |
| before seal | results/dev/baseline2_mmd_d_null_nb40.jsonl | MMD-D type-I, n_b 40, Blob-S | trial 0 |
| before seal | results/dev/disc_mmd_d_table6_nb40.jsonl | MMD-D power, n_b 40, Table 6 generator | trials 0, 1 |
| before seal | results/dev/disc_mmd_d_{released,table6}_nb10.jsonl | MMD-D power, n_b 10, both generators | trials 0 to 2 |
| before seal | results/dev/disc_mmd_d_{released,table6}_nb20.jsonl | MMD-D power, n_b 20, both generators | trials 0 to 2 |
| before seal | generator covariance check (console, seed 1, n_b 4000) | empirical blob covariances | seed 1 |

The n_b = 20 development pairs (mean difference 0.147, SD 0.204, 3 pairs) set the cohort size in PROTOCOL.md. No evaluation-cohort seed was run.

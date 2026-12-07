# Data and licenses

## Data

- Blob data is synthetic, generated in src/dktst.py from fixed seeds (seed ranges in PROTOCOL.md and the JSONL rows). No external dataset is downloaded or redistributed.
- Two samplers: the released DK-for-TST Blob sampler (reimplemented, matched bit for bit by tests/test_dktst.py) and the covariance stated in Table 6 of arXiv 2002.09116v3.
- results/ holds our raw JSONL outputs, gzip receipts and analysis records. They are our own outputs and are released under the MIT License with the code.

## Licenses

- Our code, results and site: MIT (LICENSE).
- DK-for-TST (https://github.com/fengliu90/DK-for-TST, commit 1c4065e): MIT, Copyright (c) 2021 Feng Liu. No upstream file is copied into this package; the sampler logic is reimplemented.
- The paper (arXiv 2002.09116v3) is cited, not redistributed; its PDF stays in the shared cache.
- Python dependencies pinned in environment/uv.lock (torch, numpy, scikit-learn, pytest) are installed, not redistributed; see THIRD_PARTY_NOTICES.md.
- Site build tools (Vite, TypeScript) are installed from website/package-lock.json, not redistributed.

# Feasibility

- Machine: Apple M4 Pro laptop, CPU only, macOS (Darwin 25.6.0).
- Tools: uv 0.11.31, CPython 3.12.13 (uv-managed).
- Install commands actually used, from `environment/`: `uv lock -p 3.12` then `uv sync -p 3.12`, with `UV_CACHE_DIR` set to the shared cache. Lockfile `environment/uv.lock` (sha256 73f1a879e35d428b8778afc2580a59aa678ae330b354d608e9959a3cf357f7c1), from `environment/pyproject.toml` (sha256 a71cb282ee53a7e58a7fa3546b1c1176e53c682cb5f3d5222824c992cb8fff88).
- Pinned: numpy 2.2.6, torch 2.8.0 (CPU wheel), scikit-learn 1.7.2 (only for the upstream bit-for-bit test), pytest 8.4.2.
- Upstream input: https://github.com/fengliu90/DK-for-TST at 1c4065e81fb902e46e3316bfd98eadd0b7f22d74 (MIT), read from the shared cache. `Deep_Kernel_Blob.py` sha256 a1ce28411511b3cdea8b9531ee0837da04bce9054ad0eb830203a009034684e8; `utils.py` sha256 0f624093ab68b7a23ac3051fffa32ea2db36f291e8b362a031cf1e480016c1b3. The upstream script is not run (it hard-codes CUDA); `src/dktst.py` reimplements its Blob path.
- Data: synthetic, generated from seeds; nothing downloaded.
- Preflight (actual local execution): `environment/.venv/bin/python -m pytest -q tests` passed 6 of 6, including the bit-for-bit match of the released sampler. Baseline runs: see BASELINE_FIDELITY.md.
- Measured cost per trial (training plus 50 test pairs x 200 permutations): MMD-D 13 to 18 s at n_b = 40, 6 to 10 s at n_b = 20, 3 to 6 s at n_b = 10; MMD-O 5 to 8 s at n_b = 40.
- Estimated sealed run: 35 trials x 2 samplers x (about 8.5 s MMD-D plus about 3 s MMD-O) is about 13 minutes (estimate from development timings, not timed).

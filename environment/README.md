# Environment setup

Needs uv (0.11 or later). From this directory:

```
uv sync -p 3.12
.venv/bin/python -m pytest -q ../tests
```

`uv sync` installs the exact versions in `uv.lock` (numpy 2.2.6, torch 2.8.0 CPU, scikit-learn 1.7.2, pytest 8.4.2) into `.venv/`. uv downloads CPython 3.12 if it is missing. The bit-for-bit sampler test reads the upstream script from `../../../cache/repos/DK-for-TST` and is skipped when that clone is absent; to get it, run `git clone https://github.com/fengliu90/DK-for-TST` there and check out 1c4065e81fb902e46e3316bfd98eadd0b7f22d74. No GPU, no credentials and no network access are needed after the install.

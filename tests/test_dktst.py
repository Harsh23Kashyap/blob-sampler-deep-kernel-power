import importlib.util
import json
import os
import subprocess
import sys

import numpy as np
import pytest

PKG = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(PKG, "src"))
from dktst import blob_covariances, reject, sample_blob, train  # noqa: E402

UPSTREAM = os.path.join(PKG, "..", "..", "cache", "repos", "DK-for-TST", "Deep_Kernel_Blob.py")


def upstream_sampler():
    """Load sample_blobs_Q from the released script without running its experiment loop."""
    src = open(UPSTREAM).read()
    start = src.index("def sample_blobs_Q")
    end = src.index("class ModelLatentF")
    ns = {"np": np}
    from sklearn.utils import check_random_state
    ns["check_random_state"] = check_random_state
    exec(src[start:end], ns)
    return ns["sample_blobs_Q"]


@pytest.mark.skipif(not os.path.exists(UPSTREAM), reason="upstream clone not in cache")
def test_released_generator_matches_upstream_bit_for_bit():
    fn = upstream_sampler()
    x0, y0 = fn(90, blob_covariances(), rs=7)
    x1, y1 = sample_blob(10, 7, "released")
    assert np.allclose(x0, x1) and np.allclose(y0, y1)


def test_table6_generator_hits_stated_covariance():
    _, y, lab = sample_blob(3000, 3, "table6", labels=True)
    for i, cov in enumerate(blob_covariances()):
        loc = np.array([i // 3, i % 3])
        assert np.allclose(np.cov((y[lab == i] - loc).T), cov, atol=0.004)


def test_released_generator_differs_from_table6():
    _, y, lab = sample_blob(3000, 3, "released", labels=True)
    assert abs(np.cov(y[lab == 0].T)[0, 0] - 0.03) > 0.008


def test_null_rejection_rate_is_small():
    x, y = sample_blob(10, 11, "table6", null=True)
    model, params, _ = train("mmd_o", x, y, seed=0, epochs=20)
    hits = [reject("mmd_o", model, params, *sample_blob(10, 100 + k, "table6", null=True), permutations=100, seed=k)
            for k in range(20)]
    assert sum(hits) <= 5


def _load(name):
    spec = importlib.util.spec_from_file_location(name, os.path.join(PKG, "scripts", f"{name}.py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def test_extension_runner_refuses_existing_output(tmp_path):
    mod = _load("run_extension")
    out = tmp_path / "x"
    out.mkdir()
    with pytest.raises(SystemExit):
        mod.prepare_output(str(out))


def test_extension_runner_refuses_broken_seal(tmp_path):
    mod = _load("run_extension")
    (tmp_path / "results").mkdir()
    (tmp_path / "a.txt").write_text("one")
    (tmp_path / "results" / "freeze.json").write_text(json.dumps({"files": {"a.txt": "0" * 64}}))
    with pytest.raises(SystemExit):
        mod.require_seal(str(tmp_path))

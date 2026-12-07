"""Blob two-sample tests with a learned deep kernel (MMD-D) and an optimized Gaussian kernel (MMD-O).

Reimplemented from fengliu90/DK-for-TST at 1c4065e (MIT License, Copyright (c) 2021 Feng Liu):
the generators follow Deep_Kernel_Blob.py and the statistics follow utils.py (MMDu, h1_mean_var_gram,
mmd2_permutations). Runs on CPU.
"""
import numpy as np
import torch

DTYPE = torch.float32
LOCS = [(r, c) for r in range(3) for c in range(3)]


def blob_covariances():
    covs = np.zeros((9, 2, 2))
    for i in range(9):
        covs[i] = np.eye(2) * 0.03
        if i < 4:
            covs[i][0, 1] = covs[i][1, 0] = -0.02 - 0.002 * i
        if i > 4:
            covs[i][0, 1] = covs[i][1, 0] = 0.02 + 0.002 * (i - 5)
    return covs


def sample_blob(n_per_mode, seed, generator, null=False, labels=False):
    """Return X, Y with 9 * n_per_mode rows each.

    generator "released": Y blob i is z @ L_i with L_i the lower Cholesky factor of Sigma_i, as in the
    released script; its covariance is L_i^T L_i, not Sigma_i.
    generator "table6": Y blob i is z @ L_i^T, covariance Sigma_i as written in Table 6.
    null=True draws Y from P (Blob-S with Table 6 variance 0.03).
    """
    rs = np.random.RandomState(seed)
    n = 9 * n_per_mode
    x = rs.multivariate_normal(np.zeros(2), np.eye(2) * 0.03, size=n)
    z = rs.multivariate_normal(np.zeros(2), np.eye(2), size=n)
    x[:, 0] += rs.randint(3, size=n)
    x[:, 1] += rs.randint(3, size=n)
    row = rs.randint(3, size=n)
    col = rs.randint(3, size=n)
    y = np.array(z)
    for i, cov in enumerate(blob_covariances()):
        if null:
            cov = np.eye(2) * 0.03
        chol = np.linalg.cholesky(cov)
        mix = chol if generator == "released" else chol.T
        mask = (row == LOCS[i][0]) & (col == LOCS[i][1])
        y[mask] = np.einsum("nj,jk->nk", z[mask], mix) + np.array(LOCS[i])
    if labels:
        return x, y, row * 3 + col
    return x, y


class Featurizer(torch.nn.Module):
    def __init__(self, width=50):
        super().__init__()
        self.net = torch.nn.Sequential(
            torch.nn.Linear(2, width), torch.nn.Softplus(),
            torch.nn.Linear(width, width), torch.nn.Softplus(),
            torch.nn.Linear(width, width), torch.nn.Softplus(),
            torch.nn.Linear(width, width),
        )

    def forward(self, s):
        return self.net(s)


def sqdist(a):
    norm = (a ** 2).sum(1, keepdim=True)
    d = norm + norm.T - 2.0 * a @ a.T
    return d.clamp_min(0)


def gram(kind, s, params, model=None):
    d_org = sqdist(s)
    if kind == "mmd_o":
        return torch.exp(-d_org / params["sigma0"] ** 2)
    eps = torch.sigmoid(params["eps"])
    d_feat = sqdist(model(s))
    sigma, sigma0 = params["sigma"] ** 2, params["sigma0"] ** 2
    return (1 - eps) * torch.exp(-d_feat / sigma0 - d_org / sigma) + eps * torch.exp(-d_org / sigma)


def mmd_and_var(k, n):
    kx, ky, kxy = k[:n, :n], k[n:, n:], k[:n, n:]
    denom = n * (n - 1)
    xx = (kx.sum() - kx.diag().sum()) / denom
    yy = (ky.sum() - ky.diag().sum()) / denom
    xy = (kxy.sum() - kxy.diag().sum()) / denom
    hh = kx + ky - kxy - kxy.T
    v1 = torch.dot(hh.sum(1) / n, hh.sum(1) / n) / n
    v2 = hh.sum() / n / n
    return xx - 2 * xy + yy, 4 * (v1 - v2 ** 2)


def init_params(kind, rs):
    if kind == "mmd_o":
        return {"sigma0": torch.tensor([np.sqrt(2.0 * 0.03 * 2)], dtype=DTYPE, requires_grad=True)}
    return {
        "eps": torch.tensor(rs.rand(1) * 1e-10, dtype=DTYPE, requires_grad=True),
        "sigma": torch.tensor(np.sqrt(rs.rand(1) * 0.3), dtype=DTYPE, requires_grad=True),
        "sigma0": torch.tensor(np.sqrt(rs.rand(1) * 0.002), dtype=DTYPE, requires_grad=True),
    }


def train(kind, x, y, seed, epochs=1000, lr=0.0005):
    """Maximize J = MMD^2 / sqrt(var + 1e-8) on the training pair. Returns (model, params, final J)."""
    torch.manual_seed(seed)
    rs = np.random.RandomState(seed)
    s = torch.tensor(np.concatenate([x, y]), dtype=DTYPE)
    n = x.shape[0]
    model = Featurizer() if kind == "mmd_d" else None
    params = init_params(kind, rs)
    trainable = list(params.values()) + (list(model.parameters()) if model else [])
    opt = torch.optim.Adam(trainable, lr=lr)
    j_val = float("nan")
    for _ in range(epochs):
        mmd2, var = mmd_and_var(gram(kind, s, params, model), n)
        j = mmd2 / torch.sqrt(var + 1e-8)
        opt.zero_grad()
        (-j).backward()
        opt.step()
        j_val = j.item()
    return model, params, j_val


def perm_test(k, n, permutations, gen):
    """Permutation p-value as in utils.mmd2_permutations: share of permuted statistics strictly above."""
    m = k.shape[0]
    ws = torch.full((permutations + 1, m), -1.0, dtype=k.dtype)
    ws[-1, :n] = 1.0
    for i in range(permutations):
        ws[i, torch.randperm(m, generator=gen)[:n]] = 1.0
    biased = torch.einsum("pi,ij,pj->p", ws, k, ws)
    is_x = ws > 0
    x_idx = is_x.nonzero()[:, 1].view(permutations + 1, n)
    y_idx = (~is_x).nonzero()[:, 1].view(permutations + 1, n)
    cross = k.take(y_idx * m + x_idx).sum(1)
    ests = (biased - k.trace() + 2 * cross) / (n * (n - 1))
    return float((ests[:-1] > ests[-1]).float().mean())


@torch.no_grad()
def reject(kind, model, params, x, y, alpha=0.05, permutations=200, seed=0):
    s = torch.tensor(np.concatenate([x, y]), dtype=DTYPE)
    k = gram(kind, s, params, model)
    gen = torch.Generator().manual_seed(seed)
    return int(perm_test(k, x.shape[0], permutations, gen) <= alpha)

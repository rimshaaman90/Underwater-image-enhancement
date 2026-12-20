"""Underwater image enhancement pipelines (OpenCV / NumPy)."""
import cv2, numpy as np

def red_compensate(img, alpha=1.0):
    """Ancuti-style red-channel compensation: red is lost first underwater, borrow from green."""
    f = img.astype(np.float32) / 255
    b, g, r = cv2.split(f)
    r2 = r + alpha * (g.mean() - r.mean()) * (1 - r) * g
    return np.clip(cv2.merge((b, g, r2)), 0, 1)

def gray_world(f, strength=1.0):
    """Gray-world gains; strength<1 applies only part of the correction (gain**strength)
    to avoid over-correcting scenes dominated by one real colour (e.g. green algae)."""
    avg = f.reshape(-1, 3).mean(0)
    return np.clip(f * (avg.mean() / avg) ** strength, 0, 1)

def white_balance(img, alpha=1.0, strength=1.0):
    """Red compensation + gray-world."""
    return (gray_world(red_compensate(img, alpha), strength) * 255).astype(np.uint8)

def clahe_lab(img, clip=2.5, grid=(8, 8)):
    l, a, b = cv2.split(cv2.cvtColor(img, cv2.COLOR_BGR2LAB))
    l = cv2.createCLAHE(clip, grid).apply(l)
    return cv2.cvtColor(cv2.merge((l, a, b)), cv2.COLOR_LAB2BGR)

def gamma(img, g=1.2):
    lut = np.array([(i / 255.0) ** (1 / g) * 255 for i in range(256)], np.uint8)
    return cv2.LUT(img, lut)

def stretch(img, lo=0.5, hi=99.5):
    """Linear contrast stretch between two percentiles."""
    f = img.astype(np.float32); a, b = np.percentile(f, lo), np.percentile(f, hi)
    return np.clip((f - a) / max(b - a, 1) * 255, 0, 255).astype(np.uint8)

def unsharp(img, amount=0.8, sigma=2):
    blur = cv2.GaussianBlur(img, (0, 0), sigma)
    return cv2.addWeighted(img, 1 + amount, blur, -amount, 0)

def _dark(I, size):
    return cv2.erode(np.min(I, axis=2), np.ones((size, size), np.uint8))

def dehaze(img, omega=0.8, t0=0.2, size=15, use_red=False):
    """Dark-channel-prior dehazing. use_red=False uses all channels; for underwater the
    red channel is ignored (UDCP) so the heavily attenuated red does not bias the prior."""
    I = img.astype(np.float32) / 255
    I_b, I_g, I_r = cv2.split(I)
    dc_src = I if use_red else cv2.merge((I_b, I_g, I_g))  # UDCP: B,G only
    dc = _dark(dc_src, size)
    n = max(dc.size // 1000, 1)
    idx = np.argsort(dc.ravel())[-n:]
    A = I.reshape(-1, 3)[idx].mean(0)
    A = np.maximum(A, 0.3)
    t = 1 - omega * _dark(dc_src / np.maximum(A, 1e-3), size)
    # guided-filter refinement of the transmission map
    t = cv2.ximgproc.guidedFilter(img, t.astype(np.float32), 40, 1e-3) if hasattr(cv2, 'ximgproc') else cv2.bilateralFilter(t.astype(np.float32), 15, 0.1, 15)
    t = np.clip(t, t0, 1)[..., None]
    J = (I - A) / t + A
    return (np.clip(J, 0, 1) * 255).astype(np.uint8)

def _weights(x):
    g = cv2.cvtColor(x, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255
    lap = np.abs(cv2.Laplacian(g, cv2.CV_32F))
    sat = x.astype(np.float32).std(axis=2) / 255
    exp = np.exp(-((g - 0.5) ** 2) / (2 * 0.25 ** 2))
    return lap + sat + exp + 1e-6

def _gpyr(x, n): 
    p=[x]
    for _ in range(n-1): p.append(cv2.pyrDown(p[-1]))
    return p
def _lpyr(x, n):
    g=_gpyr(x,n); l=[]
    for i in range(n-1):
        up=cv2.pyrUp(g[i+1],dstsize=(g[i].shape[1],g[i].shape[0])); l.append(g[i]-up)
    l.append(g[-1]); return l

def fusion(img, levels=5, wb_strength=1.0):
    """Multi-scale (Laplacian-pyramid) fusion of two corrected versions of the white-balanced image."""
    wb = white_balance(img, strength=wb_strength)
    inputs = [clahe_lab(wb, 2.0), gamma(wb, 1.4)]
    w = [_weights(x) for x in inputs]; s = sum(w); w = [x / s for x in w]
    out = None
    for x, wi in zip(inputs, w):
        lp = _lpyr(x.astype(np.float32), levels)
        gp = _gpyr(wi, levels)
        cur = [l * g[..., None] for l, g in zip(lp, gp)]
        out = cur if out is None else [a + b for a, b in zip(out, cur)]
    res = out[-1]
    for lvl in range(levels - 2, -1, -1):
        res = cv2.pyrUp(res, dstsize=(out[lvl].shape[1], out[lvl].shape[0])) + out[lvl]
    return np.clip(res, 0, 255).astype(np.uint8)

def denoise(img, h=4):
    return cv2.fastNlMeansDenoisingColored(img, None, h, h, 7, 21)

# ---- individual techniques (shown in the app's technique selector) ----
TECHNIQUES = {
    "white_balance": ("Red compensation + Gray-World white balance", white_balance),
    "clahe":         ("CLAHE (LAB lightness)", lambda im: clahe_lab(im)),
    "dehaze":        ("Underwater dark-channel-prior dehazing (UDCP)", dehaze),
    "fusion":        ("Multi-scale image fusion", fusion),
}

# ---- best pipeline chosen per dataset (justified in the report) ----
BEST = {
    "uodd_a": ("White balance → CLAHE → gamma",
               lambda im: gamma(clahe_lab(white_balance(im), 2.5), 1.15)),
    "uodd_b": ("UDCP dehazing → white balance → sharpening",
               lambda im: unsharp(white_balance(dehaze(im, omega=0.7), alpha=0.5, strength=0.6), 0.5)),
    "euvp":   ("Red compensation + partial white balance → contrast stretch",
               lambda im: stretch(white_balance(im, 1.0, 0.7), 0.5, 99.5)),
}

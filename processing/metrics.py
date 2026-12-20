import cv2, numpy as np
def entropy(g):
    h=np.bincount(g.ravel(),minlength=256)/g.size; h=h[h>0]; return float(-(h*np.log2(h)).sum())
def colorfulness(img):  # Hasler & Susstrunk
    b,g,r=[img[...,i].astype(np.float32) for i in range(3)]
    rg=r-g; yb=0.5*(r+g)-b
    return float(np.hypot(rg.std(),yb.std())+0.3*np.hypot(rg.mean(),yb.mean()))
def uciqe(img):
    lab=cv2.cvtColor(img.astype(np.float32)/255,cv2.COLOR_BGR2LAB)
    L,a,b=lab[...,0]/100,lab[...,1]/100,lab[...,2]/100
    chroma=np.hypot(a,b); sc=chroma.std()
    conl=np.percentile(L,99)-np.percentile(L,1)
    sat=chroma/np.sqrt(chroma**2+L**2+1e-6); mus=sat.mean()
    return float(0.4680*sc+0.2745*conl+0.2576*mus)
def evaluate(img, gt=None):
    g=cv2.cvtColor(img,cv2.COLOR_BGR2GRAY)
    b,gr,r=[float(img[...,i].mean()) for i in range(3)]
    return dict(
        r_over_g=round(r/gr,3), b_over_g=round(b/gr,3),   # colour cast (1.0 = balanced)
        contrast=round(float(g.std()),2),                  # grayscale std
        brightness=round(float(cv2.cvtColor(img,cv2.COLOR_BGR2LAB)[...,0].mean()*100/255),2),
        sharpness=round(float(cv2.Laplacian(g,cv2.CV_64F).var()),2),
        entropy=round(entropy(g),3), colorfulness=round(colorfulness(img),2), uciqe=round(uciqe(img),4),
        **(reference_scores(img, gt) if gt is not None else {}))

def reference_scores(img, gt):
    """Full-reference scores (only for datasets that ship ground-truth images, e.g. EUVP)."""
    from skimage.metrics import peak_signal_noise_ratio as psnr, structural_similarity as ssim
    return dict(psnr=round(float(psnr(gt, img)),2), ssim=round(float(ssim(gt, img, channel_axis=2)),3))

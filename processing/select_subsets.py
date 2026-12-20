"""Split UODD into 3 water-condition groups (k-means on colour/contrast/haze stats) and sample 10 images each."""
import cv2, numpy as np, glob, os, shutil, json, random
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler
random.seed(0); np.random.seed(0)
files = sorted(glob.glob('raw/uodd_repo/*/imgs/*/*.jpg'))
feats=[]
for p in files:
    im=cv2.imread(p)
    if im is None: feats.append(None); continue
    im=cv2.resize(im,(320,240)); b,g,r=[im[...,i].mean() for i in range(3)]
    gr=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY)
    feats.append([r/g,b/g,gr.std(),np.min(im,2).mean(),gr.mean()])
ok=[i for i,f in enumerate(feats) if f is not None]
X=np.array([feats[i] for i in ok]); Xs=StandardScaler().fit_transform(X)
km=KMeans(3,n_init=10,random_state=0).fit(Xs); lab=km.labels_
# order clusters by mean red/green ratio ascending => A = strongest cast
order=np.argsort([X[lab==k,0].mean() for k in range(3)])
names={order[0]:'uodd_a',order[1]:'uodd_b',order[2]:'uodd_c'}
summary={}
for k in range(3):
    idx=np.where(lab==k)[0]
    d=np.linalg.norm(Xs[idx]-km.cluster_centers_[k],axis=1)
    near=idx[np.argsort(d)[:60]]           # 60 most typical images of the group
    pick=random.sample(list(near),10)
    n=names[k]; out=f'raw/{n}'; shutil.rmtree(out,ignore_errors=True); os.makedirs(out)
    for j,i in enumerate(pick):
        im=cv2.imread(files[ok[i]]); h,w=im.shape[:2]; s=800/max(h,w)
        if s<1: im=cv2.resize(im,None,fx=s,fy=s,interpolation=cv2.INTER_AREA)
        cv2.imwrite(f'{out}/img{j+1:02d}.jpg',im,[cv2.IMWRITE_JPEG_QUALITY,95])
    summary[n]=dict(group_size=int(len(idx)),centroid=dict(zip(['r_over_g','b_over_g','gray_std','dark_channel','brightness'],X[idx].mean(0).round(3).tolist())),source=[os.path.relpath(files[ok[i]],'raw/uodd_repo') for i in pick])
json.dump(summary,open('subset_summary.json','w'),indent=1); print(json.dumps({k:(v['group_size'],v['centroid']) for k,v in summary.items()},indent=1))

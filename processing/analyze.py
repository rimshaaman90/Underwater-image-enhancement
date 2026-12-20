import cv2, numpy as np, glob, json, os
files = sorted(glob.glob('raw/uodd_repo/*/imgs/*/*.jpg')+glob.glob('raw/uodd_repo/*/imgs/*/*.png'))
print(len(files))
rows=[]
for p in files[::4]:
    im=cv2.imread(p)
    if im is None: continue
    im=cv2.resize(im,(320,240))
    b,g,r=[im[...,i].mean() for i in range(3)]
    gray=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY)
    dc=np.min(im,axis=2).mean()
    rows.append(dict(p=p,r=r,g=g,b=b,std=float(gray.std()),mean=float(gray.mean()),dc=float(dc),
        lap=float(cv2.Laplacian(gray,cv2.CV_64F).var())))
import pandas as pd
df=pd.DataFrame(rows); df['rg']=df.r/df.g; df['bg']=df.b/df.g
print(df[['r','g','b','std','mean','dc','lap','rg','bg']].describe().round(2))
df.to_pickle('/tmp/stats.pkl')

import cv2, numpy as np, json, matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
A='../underwater-app/public/images'
M=json.load(open('../processing/metrics.json'))
DS=[('uodd_a','Dataset 1'),('uodd_b','Dataset 2'),('euvp','Dataset 3')]
rd=lambda ds,k,n: cv2.cvtColor(cv2.imread(f'{A}/{ds}/{k}/{n}'),cv2.COLOR_BGR2RGB)
# 1 problem analysis: histograms of original image
fig,ax=plt.subplots(2,3,figsize=(12,6))
for j,(ds,t) in enumerate(DS):
    im=rd(ds,'original','img01.jpg'); ax[0,j].imshow(im); ax[0,j].set_title(f'{t} – original'); ax[0,j].axis('off')
    for c,col in enumerate(['r','g','b']): ax[1,j].hist(im[...,c].ravel(),256,range=(0,255),color=col,alpha=.5)
    ax[1,j].set_xlabel('intensity'); ax[1,j].set_ylabel('pixels')
plt.tight_layout(); plt.savefig('figs/problems_hist.png',dpi=110); plt.close()
# 2 problem stats bar chart
import pandas as pd
keys=['r_over_g','b_over_g','contrast','sharpness']
fig,ax=plt.subplots(1,3,figsize=(12,3.5))
for a,(k,lab) in zip(ax,[('r_over_g','Red/Green ratio'),('contrast','Contrast (gray std)'),('brightness','Brightness (L)')]):
    vals=[np.mean([M[ds][n]['original'][k] for n in M[ds]]) for ds,_ in DS]
    a.bar(['D1','D2','D3'],vals,color=['#2e8b57','#2fb5c9','#c9a02f']); a.set_title(lab)
    for i,v in enumerate(vals): a.text(i,v,f'{v:.2f}',ha='center',va='bottom')
plt.tight_layout(); plt.savefig('figs/problems_stats.png',dpi=110); plt.close()
# 3 comparison grids original | enhanced (4 images per dataset)
for ds,t in DS:
    names=['img01.jpg','img04.jpg','img07.jpg','img09.jpg']
    fig,ax=plt.subplots(len(names),2,figsize=(8,9.2))
    for i,n in enumerate(names):
        for j,k in enumerate(['original','enhanced']):
            ax[i,j].imshow(rd(ds,k,n)); ax[i,j].axis('off')
            if i==0: ax[i,j].set_title('Original' if j==0 else 'Enhanced')
    plt.tight_layout(); plt.savefig(f'figs/{ds}_compare.png',dpi=95); plt.close()
    # technique strip
    kinds=['original','white_balance','clahe','dehaze','fusion','enhanced']; lab=['Original','White bal.','CLAHE','UDCP dehaze','Fusion','Chosen pipeline']
    fig,ax=plt.subplots(1,6,figsize=(15,2.8))
    for a,k,l in zip(ax,kinds,lab): a.imshow(rd(ds,k,'img02.jpg')); a.axis('off'); a.set_title(l,fontsize=9)
    plt.tight_layout(); plt.savefig(f'figs/{ds}_techniques.png',dpi=100); plt.close()
    # histogram before/after
    fig,ax=plt.subplots(1,2,figsize=(9,3))
    for a,k in zip(ax,['original','enhanced']):
        im=rd(ds,k,'img02.jpg')
        for c,col in enumerate(['r','g','b']): a.hist(im[...,c].ravel(),256,range=(0,255),color=col,alpha=.5)
        a.set_title(k.capitalize()+' histogram')
    plt.tight_layout(); plt.savefig(f'figs/{ds}_hist.png',dpi=100); plt.close()
# 4 tables as json
tabs={}
for ds,t in DS:
    tabs[ds]={}
    for k in ['original','white_balance','clahe','dehaze','fusion','enhanced']:
        tabs[ds][k]={m:round(float(np.mean([M[ds][n][k][m] for n in M[ds]])),3) for m in ['r_over_g','b_over_g','contrast','brightness','sharpness','entropy','colorfulness','uciqe']+(['psnr','ssim'] if ds=='euvp' else [])}
json.dump(tabs,open('mean_metrics.json','w'),indent=1)

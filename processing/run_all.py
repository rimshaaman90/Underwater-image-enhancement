import cv2, os, glob, json, shutil
import numpy as np
from enhance import TECHNIQUES, BEST
from metrics import evaluate
APP='../underwater-app/public/images'
META={}
for ds in ['uodd_a','uodd_b','uodd_c']:
    for sub in ['original','enhanced']+list(TECHNIQUES):
        shutil.rmtree(f'{APP}/{ds}/{sub}',ignore_errors=True); os.makedirs(f'{APP}/{ds}/{sub}')
    META[ds]={}
    for p in sorted(glob.glob(f'raw/{ds}/*.jpg')):
        n=os.path.basename(p); img=cv2.imread(p)
        outs={'original':img,'enhanced':BEST[ds][1](img)}
        for k,(_,fn) in TECHNIQUES.items(): outs[k]=fn(img)
        for k,v in outs.items(): cv2.imwrite(f'{APP}/{ds}/{k}/{n}',v,[cv2.IMWRITE_JPEG_QUALITY,92])
        META[ds][n]={k:evaluate(v) for k,v in outs.items()}
        print(ds,n,'done')
json.dump(META,open('metrics.json','w'),indent=1)

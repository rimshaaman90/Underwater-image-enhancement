import cv2, os, glob, json, shutil
from enhance import TECHNIQUES, BEST
from metrics import evaluate
APP='../underwater-app/public/images'
META={}
for ds in BEST:
    for sub in ['original','enhanced','reference']+list(TECHNIQUES):
        shutil.rmtree(f'{APP}/{ds}/{sub}',ignore_errors=True)
    has_gt=os.path.isdir(f'raw/{ds}_gt')            # EUVP ships paired ground-truth images
    for sub in ['original','enhanced']+list(TECHNIQUES)+(['reference'] if has_gt else []):
        os.makedirs(f'{APP}/{ds}/{sub}')
    META[ds]={}
    for p in sorted(glob.glob(f'raw/{ds}/*.jpg')):
        n=os.path.basename(p); img=cv2.imread(p)
        gt=cv2.imread(f'raw/{ds}_gt/{n}') if has_gt else None
        outs={'original':img,'enhanced':BEST[ds][1](img)}
        for k,(_,fn) in TECHNIQUES.items(): outs[k]=fn(img)
        if has_gt: outs['reference']=gt
        for k,v in outs.items(): cv2.imwrite(f'{APP}/{ds}/{k}/{n}',v,[cv2.IMWRITE_JPEG_QUALITY,95])
        META[ds][n]={k:evaluate(v,gt) for k,v in outs.items() if k!='reference'}
        print(ds,n,'done')
json.dump(META,open('metrics.json','w'),indent=1)

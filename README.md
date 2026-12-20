# Underwater Image Enhancement & Web-Based Visualization

```
processing/        Python: select_subsets.py (cluster UODD into 2 datasets), enhance.py (techniques),
                   metrics.py, run_all.py (writes images into the React app), analyze.py
underwater-app/    React (Vite) app: src/components, src/data, src/pages, public/images (original + enhanced)
report/            Report (docx) + scripts that built the figures and the report
```

## Run the React app
```
cd underwater-app
npm install
npm run dev        # open the printed URL (http://localhost:5173)
```

## Re-run the image processing
```
pip install -r requirements.txt
cd processing
# 1. put the UODD repo in processing/raw/uodd_repo (git clone https://github.com/LehiChiang/Underwater-object-detection-dataset)
python select_subsets.py   # clusters UODD images into uodd_a / uodd_b, copies 10 each to raw/
python run_all.py          # enhances all, writes public/images/... and metrics.json
cp metrics.json ../underwater-app/src/data/metrics.json
```
**EUVP (Dataset 3):** the 10 images used are already in `processing/raw/euvp/` with their ground truth in `processing/raw/euvp_gt/`
(from the `data/test` folder of https://github.com/xahidbuffon/FUnIE-GAN). `run_all.py` handles them automatically, including PSNR/SSIM.

To add RUOD, UDD or UTDAC2020 (their images are on Google Drive / Baidu, so download them yourself), put images in `processing/raw/<name>/` and add a pipeline to `BEST` in `enhance.py`.

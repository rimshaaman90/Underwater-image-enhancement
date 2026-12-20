# Underwater Image Enhancement & Web-Based Visualization

```
processing/        Python: select_subsets.py (cluster UODD into 3 datasets), enhance.py (techniques),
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
pip install opencv-contrib-python numpy scikit-learn pandas matplotlib
cd processing
# 1. put the UODD repo in processing/raw/uodd_repo (git clone https://github.com/LehiChiang/Underwater-object-detection-dataset)
python select_subsets.py   # clusters images into uodd_a / uodd_b / uodd_c, copies 10 each to raw/
python run_all.py          # enhances all, writes public/images/... and metrics.json
cp metrics.json ../underwater-app/src/data/metrics.json
```
To use RUOD or UDD instead, put images in `processing/raw/<name>/` and add a pipeline to `BEST` in `enhance.py`.

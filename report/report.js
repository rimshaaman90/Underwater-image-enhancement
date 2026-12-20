const fs=require('fs');
const {Document,Packer,Paragraph,TextRun,ImageRun,Table,TableRow,TableCell,WidthType,ShadingType,HeadingLevel,AlignmentType,LevelFormat,PageBreak,BorderStyle}=require('docx');
const sizes=JSON.parse(fs.readFileSync('sizes.json'));
const T=JSON.parse(fs.readFileSync('mean_metrics.json'));
const F='Arial';
const p=(t,o={})=>new Paragraph({spacing:{after:120,line:300},...o,children:[].concat(t).map(x=>typeof x==='string'?new TextRun({text:x,font:F,size:22}):x)});
const b=t=>new TextRun({text:t,bold:true,font:F,size:22});
const bl=t=>new Paragraph({numbering:{reference:'b',level:0},spacing:{after:60,line:280},children:(Array.isArray(t)?t:[t]).map(x=>typeof x==='string'?new TextRun({text:x,font:F,size:22}):x)});
const h1=t=>new Paragraph({heading:HeadingLevel.HEADING_1,children:[new TextRun(t)]});
const h2=t=>new Paragraph({heading:HeadingLevel.HEADING_2,children:[new TextRun(t)]});
const img=(path,w,cap)=>{const [W,H]=sizes[path];return [new Paragraph({alignment:AlignmentType.CENTER,spacing:{before:120,after:40},keepNext:true,children:[new ImageRun({type:'png',data:fs.readFileSync(path),transformation:{width:w,height:Math.round(w*H/W)},altText:{title:cap,description:cap,name:cap}})]}),
  new Paragraph({alignment:AlignmentType.CENTER,spacing:{after:200},children:[new TextRun({text:cap,italics:true,font:F,size:18})]})]};
const bd={style:BorderStyle.SINGLE,size:4,color:'BBBBBB'}, borders={top:bd,bottom:bd,left:bd,right:bd};
function table(widths,rows,head=true){
  const tw=widths.reduce((a,c)=>a+c,0);
  return new Table({width:{size:tw,type:WidthType.DXA},columnWidths:widths,rows:rows.map((r,i)=>new TableRow({tableHeader:head&&i===0,children:r.map((c,j)=>new TableCell({borders,width:{size:widths[j],type:WidthType.DXA},margins:{top:60,bottom:60,left:100,right:100},shading:head&&i===0?{type:ShadingType.CLEAR,fill:'D9EAF0',color:'auto'}:undefined,children:[new Paragraph({children:[new TextRun({text:String(c),font:F,size:19,bold:head&&i===0})]})]}))}))});
}
const names={original:'Original',white_balance:'White balance',clahe:'CLAHE',dehaze:'UDCP dehaze',fusion:'Fusion',enhanced:'Chosen pipeline'};
function mtable(ds){
  const cols=[['r_over_g','R/G'],['b_over_g','B/G'],['contrast','Contrast'],['brightness','Bright.'],['sharpness','Sharpness'],['entropy','Entropy'],['uciqe','UCIQE']];
  const rows=[['Version',...cols.map(c=>c[1])]];
  for(const k of Object.keys(names)) rows.push([names[k],...cols.map(c=>T[ds][k][c[0]])]);
  return table([1900,900,900,1100,1100,1400,1000,1000].slice(0,8).map((x,i)=>i==0?1900:Math.floor(7140/7)),rows);
}
const D=[['uodd_a','Dataset 1'],['uodd_b','Dataset 2'],['uodd_c','Dataset 3']];
const C=[];
C.push(new Paragraph({alignment:AlignmentType.CENTER,spacing:{before:1200,after:200},children:[new TextRun({text:'Underwater Image Enhancement & Web-Based Visualization',bold:true,font:F,size:40})]}));
C.push(new Paragraph({alignment:AlignmentType.CENTER,spacing:{after:200},children:[new TextRun({text:'Assignment Report (CLO-3)',font:F,size:28})]}));
C.push(p('Name: ____________________    Roll No: ____________    Course / Section: ____________________',{alignment:AlignmentType.CENTER}));
C.push(p('Dataset used: UODD (three condition-based subsets).  Tools: Python, OpenCV, React.js (Vite).',{alignment:AlignmentType.CENTER}));
C.push(new Paragraph({children:[new PageBreak()]}));

C.push(h1('1. Introduction'));
C.push(p('Underwater images suffer from light absorption and scattering. Red light is absorbed within the first few metres, which gives a green-blue colour cast; scattering by suspended particles adds a milky haze and lowers contrast, and detail is lost. These problems reduce the usefulness of images for tasks such as object detection.'));
C.push(p('This project analyses three sets of underwater images, applies enhancement and restoration techniques chosen for the problems of each set, measures the improvement with objective metrics, and presents everything in an interactive React.js application with dataset selection, image selection, a before/after slider, side-by-side view, enhancement toggle, zoom and technique information.'));

C.push(h1('2. Description of the three datasets'));
C.push(p(['The assignment offers UODD, UTDAC2020, RUOD and UDD. ',b('UODD'),' (Underwater Object Detection Dataset, 3,194 images with sea urchin, starfish, scallop and sea cucumber annotations) was used because it can be downloaded directly from GitHub. The images were captured in different locations and water conditions, so instead of three different datasets, UODD was split into ',b('three condition-based datasets'),' using k-means clustering on five measured image statistics: red/green ratio, blue/green ratio, grayscale contrast, dark-channel value (a haze indicator) and mean brightness.']));
C.push(table([1500,1300,3400,2900],[
 ['Dataset','Images in group','Typical statistics (centroid)','Description'],
 ['Dataset 1 (UODD-A)','1,421','R/G 0.34, B/G 0.66, contrast 19.9, brightness 94.9','Deep, dark green water with the heaviest colour cast'],
 ['Dataset 2 (UODD-B)','1,292','R/G 0.46, B/G 0.76, contrast 28.3, dark channel 60.9','Blue-green water, hazy with poor distant visibility'],
 ['Dataset 3 (UODD-C)','481','R/G 0.61, B/G 0.57, contrast 37.7, brightness 131','Bright, turbid shallow water with vegetation'],
]));
C.push(p('From each group, 10 typical images (chosen at random from the 60 closest to the cluster centre, fixed random seed) were enhanced and used in the application. All images were resized to at most 800 px on the longer side.',{spacing:{before:120,after:120}}));
C.push(p([b('Note: '),'RUOD and UDD are distributed through Google Drive / Baidu and could not be downloaded in the environment where this work was produced. The code works on any folder of images, so RUOD or UDD images can be placed in processing/raw/<name>/ and processed with the same scripts.']));

C.push(h1('3. Problems identified in each dataset'));
C.push(p('The problems were measured, not only observed. Figure 1 shows an original image and its RGB histogram for each dataset; Figure 2 the average statistics.'));
C.push(...img('figs/problems_hist.png',560,'Figure 1: Original images and their RGB histograms (note the shifted red histogram)'));
C.push(...img('figs/problems_stats.png',560,'Figure 2: Mean red/green ratio, contrast and brightness of the original images'));
C.push(table([1500,7500],[
 ['Dataset','Problems identified'],
 ['Dataset 1','Very strong green-blue colour cast (red is only 34% of green), low contrast (gray std 19), dark scenes, soft detail.'],
 ['Dataset 2','Moderate cast and obvious haze: distant rocks fade into the water, low visibility and lost fine detail.'],
 ['Dataset 3','Washed-out, turbid appearance, uneven illumination (bright highlights and dark patches), noise, and large areas of real green vegetation.'],
]));

C.push(h1('4. Techniques selected'));
C.push(p('Four individual techniques were implemented, plus a chosen combined pipeline per dataset. All code is in processing/enhance.py.'));
C.push(bl([b('Red compensation + Gray-World white balance: '),'the red channel is boosted using the green channel (Ancuti et al.) and the channels are then scaled to a neutral average.']));
C.push(bl([b('CLAHE: '),'contrast-limited adaptive histogram equalization on the L channel of LAB, 8×8 tiles, clip limit 2.5.']));
C.push(bl([b('UDCP dehazing: '),'underwater dark channel prior; transmission estimated from blue and green only, refined with a guided filter, then the haze model is inverted.']));
C.push(bl([b('Multi-scale fusion: '),'Laplacian-pyramid fusion of a CLAHE version and a gamma version of the white-balanced image, weighted by edge, saturation and exposure.']));
C.push(bl([b('Gamma correction, unsharp masking and non-local-means denoising '),'are used as supporting steps.']));
C.push(table([1400,3600,4000],[
 ['Dataset','Chosen pipeline','Parameters'],
 ['Dataset 1','White balance → CLAHE → gamma','CLAHE clip 2.5, gamma 1.15'],
 ['Dataset 2','UDCP dehazing → partial white balance → sharpening','ω 0.7, t0 0.2, WB strength 0.6, sharpen 0.5'],
 ['Dataset 3','Partial white balance → multi-scale fusion → denoising','WB strength 0.55, 5 pyramid levels, NLM h = 3'],
]));

C.push(h1('5. Reason for selecting each technique'));
C.push(p([b('Dataset 1: '),'the dominant problem is colour. Colour correction must come first, because CLAHE applied to a green image only amplifies the green. After white balance the image is neutral but flat, so CLAHE restores local contrast and a mild gamma lifts shadows. Dehazing was not selected because the images contain little haze (experiment: it darkened them and worsened the cast).']));
C.push(p([b('Dataset 2: '),'haze is the main loss of visibility. Dehazing is restoration (it inverts a physical model) and is applied first, so colour is corrected on the clean signal. UDCP ignores the red channel, which is nearly empty under water and would otherwise bias the estimate. A partial white balance removes the remaining tint and unsharp masking recovers edges softened by scattering.']));
C.push(p([b('Dataset 3: '),'these scenes are bright and contain real green algae. Full gray-world assumes the average colour is gray and turned them purple in testing, so the strength was reduced to 55%. Fusion balances over- and under-exposed regions without halos, and light denoising removes noise amplified by contrast enhancement.']));

C.push(h1('6. Original vs. enhanced results'));
for(const [ds,t] of D){
  C.push(h2(t));
  C.push(...img(`figs/${ds}_compare.png`,400,`Figure: ${t}, original (left) vs. enhanced with the chosen pipeline (right), four sample images`));
  C.push(...img(`figs/${ds}_techniques.png`,600,`Figure: ${t}, every technique applied to the same image`));
  C.push(...img(`figs/${ds}_hist.png`,420,`Figure: ${t}, RGB histograms before and after`));
  C.push(p(`Mean metrics over the 10 images of ${t}:`,{keepNext:true}));
  C.push(mtable(ds)); C.push(p('',{spacing:{after:120}}));
}
C.push(p([b('Metric definitions. '),'R/G and B/G: mean red (blue) over mean green, where 1.0 means no cast. Contrast: standard deviation of the gray image. Brightness: mean LAB lightness (0–100). Sharpness: variance of the Laplacian. Entropy: Shannon entropy of the gray histogram. UCIQE: underwater colour image quality evaluation (chroma deviation, luminance contrast, saturation).']));

C.push(h1('7. React application screenshots'));
C.push(p('The application (Vite + React) follows the suggested structure: components/DatasetSelector, ImageViewer, ComparisonView and TechniqueInfo, data/imageData.js, pages/Dashboard.jsx and App.jsx.'));
const sh=(path,cap)=>{const [W,H]=sizes[path];const w=250;return new TableCell({borders:{top:{style:BorderStyle.NONE},bottom:{style:BorderStyle.NONE},left:{style:BorderStyle.NONE},right:{style:BorderStyle.NONE}},width:{size:4500,type:WidthType.DXA},children:[new Paragraph({alignment:AlignmentType.CENTER,children:[new ImageRun({type:'png',data:fs.readFileSync(path),transformation:{width:w,height:Math.round(w*H/W)},altText:{title:cap,description:cap,name:cap}})]}),new Paragraph({alignment:AlignmentType.CENTER,spacing:{after:160},children:[new TextRun({text:cap,italics:true,font:F,size:17})]})]})};
C.push(new Table({width:{size:9000,type:WidthType.DXA},columnWidths:[4500,4500],rows:[
 new TableRow({children:[sh('shots/app_01_dashboard.png','Figure: Dashboard, Dataset 1, before/after slider'),sh('shots/app_02_dataset2.png','Figure: Dataset 2 with technique information and metrics')]}),
 new TableRow({children:[sh('shots/app_03_sidebyside.png','Figure: Dataset 3, side-by-side view'),sh('shots/app_04_toggle_clahe.png','Figure: Enhancement toggle with the CLAHE technique')]}),
]}));
C.push(p('Interactive features: (1) before/after slider, (2) side-by-side view, (3) enhancement ON/OFF toggle, (4) zoom 1×–3×, (5) technique selector with per-image metrics.',{spacing:{before:160,after:120}}));

C.push(h1('8. Results and observations'));
C.push(bl([b('Dataset 1: '),'colour cast removed (R/G 0.34 → 1.00, B/G 0.67 → 1.00); contrast 19.3 → 30.3 (+57%); sharpness 42 → 303 (about 7×); entropy 6.12 → 6.84.']));
C.push(bl([b('Dataset 2: '),'R/G 0.45 → 0.79; contrast 27.4 → 29.9; sharpness 62 → 300 (about 5×); distant structure is visible after dehazing. Brightness decreased (51 → 35), which is a known side-effect of dark-channel dehazing.']));
C.push(bl([b('Dataset 3: '),'R/G 0.62 → 0.89; sharpness 1503 → 2423 (+61%); contrast almost unchanged (42.8 → 43.9) because these images already had good contrast; the improvement is mainly colour and illumination balance.']));
C.push(p([b('A caution about UCIQE and colourfulness. '),'These two metrics were lower after enhancement for the white-balanced results (for example Dataset 1: UCIQE 0.31 → 0.20). The reason is that they reward chroma, and a strong green cast produces a lot of chroma. Removing the cast therefore lowers the score even though the image looks far more natural. For this reason the R/G and B/G ratios were used as the primary colour measure, and the visual results were checked by eye. CLAHE alone gives the highest UCIQE and sharpness in every dataset, but it leaves the colour cast untouched.'],{spacing:{before:120,after:120}}));
C.push(p([b('Best technique. '),'There is no single best technique: white balance is best for colour, CLAHE for contrast and detail, UDCP for haze, and fusion for balanced illumination. The chosen pipelines combine them in the order that suits each dataset. The metrics also show weak points: the dehazed results are darker and CLAHE can amplify noise.']));

C.push(h1('9. Conclusion'));
C.push(p('Three groups of UODD images with different degradations were analysed, and a pipeline matched to the dominant problem of each was applied: white balance with CLAHE for the strong colour cast, dehazing with sharpening for hazy water, and fusion with denoising for bright turbid water. The measurements show clear gains in colour balance and sharpness, with some trade-offs (darker dehazed images). The React application lets a user select a dataset and image, compare original and enhanced versions in several ways and read why each technique was used. Possible future work: evaluating with the UIQM metric, trying learning-based methods such as FUnIE-GAN on EUVP (bonus), and testing whether enhancement improves object-detection accuracy.'));

C.push(new Paragraph({children:[new PageBreak()]}));
C.push(h1('Appendix A: Viva preparation'));
const qa=[
['What problems were present in each dataset?','Dataset 1: heavy green cast, low contrast, dark. Dataset 2: haze and lost visibility. Dataset 3: washed-out, uneven illumination, noise, green vegetation.'],
['Why did you select a particular technique?','Each was chosen for the dominant measured problem (Section 5): white balance for colour cast, UDCP for haze, fusion for uneven exposure.'],
['How did the technique improve the image?','See Section 8: the colour ratios moved towards 1, contrast and sharpness increased, and hidden detail became visible.'],
['Enhancement vs. restoration?','Enhancement improves appearance without modelling how the image was degraded (CLAHE, gamma, sharpening). Restoration models the degradation (light attenuation and scattering, I = J·t + A·(1−t)) and inverts it, as dehazing does.'],
['How are processed images integrated into React?','Python writes files to public/images/<dataset>/<technique>/imgNN.jpg. data/imageData.js lists datasets, images and technique text, and data/metrics.json holds the measured values. Components build the image URL from the chosen dataset, technique and image.'],
['How does the app let users compare?','ComparisonView offers a slider (the original is clipped with CSS clip-path over the enhanced image), side-by-side view, ON/OFF toggle and zoom.'],
['Which technique produced the best results and why?','Depends on the dataset. White balance fixes colour; CLAHE gives the strongest contrast but leaves the cast; the combined pipelines give the most natural overall result.'],
];
for(const [q,a] of qa){C.push(p([b('Q: '+q)],{spacing:{before:120,after:40}}));C.push(p('A: '+a));}
C.push(h1('Appendix B: How to run'));
C.push(bl('Python: pip install opencv-contrib-python numpy scikit-learn pandas matplotlib; cd processing; python select_subsets.py; python run_all.py'));
C.push(bl('React: cd underwater-app; npm install; npm run dev, then open the URL shown.'));

const doc=new Document({
 styles:{default:{document:{run:{font:F,size:22}}},paragraphStyles:[
  {id:'Heading1',name:'Heading 1',basedOn:'Normal',next:'Normal',quickFormat:true,run:{font:F,size:30,bold:true,color:'1F4E5F'},paragraph:{spacing:{before:320,after:140},keepNext:true,outlineLevel:0}},
  {id:'Heading2',name:'Heading 2',basedOn:'Normal',next:'Normal',quickFormat:true,run:{font:F,size:25,bold:true,color:'2F7C93'},paragraph:{spacing:{before:240,after:100},keepNext:true,outlineLevel:1}}]},
 numbering:{config:[{reference:'b',levels:[{level:0,format:LevelFormat.BULLET,text:'•',alignment:AlignmentType.LEFT,style:{paragraph:{indent:{left:720,hanging:360}}}}]}]},
 sections:[{properties:{page:{size:{width:11906,height:16838},margin:{top:1440,bottom:1440,left:1440,right:1440}}},children:C}]});
Packer.toBuffer(doc).then(b=>{fs.writeFileSync('Underwater_Enhancement_Report.docx',b);console.log('ok')});

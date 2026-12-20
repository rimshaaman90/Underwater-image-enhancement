import { useState } from "react";
import { datasets, techniquesFor } from "../data/imageData";
import DatasetSelector from "../components/DatasetSelector";
import ImageViewer from "../components/ImageViewer";
import ComparisonView from "../components/ComparisonView";
import TechniqueInfo from "../components/TechniqueInfo";

export default function Dashboard() {
  const [key, setKey] = useState("uodd_a");
  const [img, setImg] = useState(datasets.uodd_a.images[0]);
  const [techId, setTechId] = useState("enhanced");

  const ds = datasets[key];
  const techniques = techniquesFor(key);
  const technique = techniques.find((t) => t.id === techId);
  const base = `/images/${key}`;

  const changeDataset = (k) => { setKey(k); setImg(datasets[k].images[0]); setTechId("enhanced"); };

  return (
    <div className="app">
      <header>
        <h1>Underwater Image Enhancement Viewer</h1>
        <p className="muted">Compare original and enhanced underwater images from the UODD and EUVP datasets.</p>
      </header>

      <DatasetSelector datasets={datasets} value={key} onChange={changeDataset} />
      <ImageViewer dataset={key} images={ds.images} selected={img} onSelect={setImg} />

      <div className="panel">
        <h2>Technique</h2>
        <div className="btn-row">
          {techniques.map((t) => (
            <button key={t.id} className={t.id === techId ? "btn active" : "btn"} onClick={() => setTechId(t.id)}>
              {t.id === "enhanced" ? "★ Best pipeline" : t.name.split(" (")[0].split(" + ")[0]}
            </button>
          ))}
        </div>
      </div>

      <ComparisonView original={`${base}/original/${img}`} enhanced={`${base}/${techId}/${img}`} />
      <TechniqueInfo technique={technique} dataset={key} image={img} />
    </div>
  );
}

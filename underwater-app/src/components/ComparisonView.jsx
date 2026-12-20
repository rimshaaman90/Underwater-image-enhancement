import { useState } from "react";

// Three ways to compare: before/after slider, side-by-side, and an enhancement toggle.
// A shared zoom level (CSS scale) can be applied to every mode.
export default function ComparisonView({ original, enhanced }) {
  const [mode, setMode] = useState("slider");
  const [pos, setPos] = useState(50);
  const [showEnhanced, setShowEnhanced] = useState(true);
  const [zoom, setZoom] = useState(1);

  const zoomed = { transform: `scale(${zoom})`, transformOrigin: "center", transition: "transform .15s" };

  return (
    <div className="panel">
      <h2>3. Before / After</h2>
      <div className="btn-row">
        {[["slider", "Slider"], ["side", "Side by side"], ["toggle", "Toggle"]].map(([m, label]) => (
          <button key={m} className={mode === m ? "btn active" : "btn"} onClick={() => setMode(m)}>{label}</button>
        ))}
        <label className="zoom">Zoom {zoom.toFixed(1)}×
          <input type="range" min="1" max="3" step="0.1" value={zoom} onChange={(e) => setZoom(+e.target.value)} />
        </label>
      </div>

      {mode === "slider" && (
        <div className="frame">
          <div className="slider-box" style={zoomed}>
            <img src={enhanced} alt="enhanced" />
            <div className="clip" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
              <img src={original} alt="original" />
            </div>
            <div className="handle" style={{ left: `${pos}%` }} />
            <span className="tag left">Original</span>
            <span className="tag right">Enhanced</span>
          </div>
          <input className="range" type="range" min="0" max="100" value={pos} onChange={(e) => setPos(+e.target.value)} />
        </div>
      )}

      {mode === "side" && (
        <div className="side">
          <figure><div className="frame"><img src={original} alt="original" style={zoomed} /></div><figcaption>Original</figcaption></figure>
          <figure><div className="frame"><img src={enhanced} alt="enhanced" style={zoomed} /></div><figcaption>Enhanced</figcaption></figure>
        </div>
      )}

      {mode === "toggle" && (
        <div>
          <label className="switch">
            <input type="checkbox" checked={showEnhanced} onChange={(e) => setShowEnhanced(e.target.checked)} />
            Enhancement {showEnhanced ? "ON" : "OFF"}
          </label>
          <div className="frame"><img src={showEnhanced ? enhanced : original} alt="result" style={zoomed} /></div>
        </div>
      )}
    </div>
  );
}

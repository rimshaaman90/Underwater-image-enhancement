import { originalMetrics, metricsFor } from "../data/imageData";

const ROWS = [
  ["r_over_g", "Red/Green ratio (1 = balanced)"],
  ["b_over_g", "Blue/Green ratio (1 = balanced)"],
  ["contrast", "Contrast (gray std)"],
  ["brightness", "Brightness (L, 0-100)"],
  ["sharpness", "Sharpness (Laplacian var.)"],
  ["entropy", "Entropy"],
  ["uciqe", "UCIQE"],
  ["psnr", "PSNR vs reference (dB)"],
  ["ssim", "SSIM vs reference"],
];

export default function TechniqueInfo({ technique, dataset, image }) {
  const o = originalMetrics(dataset, image);
  const e = metricsFor(dataset, image, technique.id);
  return (
    <div className="panel">
      <h2>4. Technique information</h2>
      <h3>{technique.name}</h3>
      <p><strong>Description:</strong> {technique.description}</p>
      <p><strong>Why selected:</strong> {technique.why}</p>
      <p><strong>Result / observation:</strong> {technique.result}</p>
      {e && <table>
        <thead><tr><th>Metric (this image)</th><th>Original</th><th>Enhanced</th></tr></thead>
        <tbody>
          {ROWS.filter(([k]) => o[k] !== undefined).map(([k, label]) => (
            <tr key={k}><td>{label}</td><td>{o[k]}</td><td>{e[k]}</td></tr>
          ))}
        </tbody>
      </table>}
    </div>
  );
}

export default function DatasetSelector({ datasets, value, onChange }) {
  return (
    <div className="panel">
      <h2>1. Dataset</h2>
      <div className="btn-row">
        {Object.entries(datasets).map(([key, d]) => (
          <button key={key} className={key === value ? "btn active" : "btn"} onClick={() => onChange(key)}>
            {d.name}
          </button>
        ))}
      </div>
      <p className="muted">{datasets[value].source}</p>
      <p><strong>Problems found:</strong> {datasets[value].problems.join(" · ")}</p>
    </div>
  );
}

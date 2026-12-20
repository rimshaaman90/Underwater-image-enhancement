// Thumbnail strip to pick an image of the current dataset.
export default function ImageViewer({ dataset, images, selected, onSelect }) {
  return (
    <div className="panel">
      <h2>2. Image</h2>
      <div className="thumbs">
        {images.map((f) => (
          <img
            key={f}
            src={`/images/${dataset}/original/${f}`}
            alt={f}
            className={f === selected ? "thumb sel" : "thumb"}
            onClick={() => onSelect(f)}
          />
        ))}
      </div>
    </div>
  );
}

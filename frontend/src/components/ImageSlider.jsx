import { useState } from 'react';

export default function ImageSlider({ images, alt }) {
  const [current, setCurrent] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  // Normalize: support both old single-image products and new multi-image ones
  const imgList = images && images.length > 0 ? images : [];
  if (imgList.length === 0) return null;

  // Resolve relative URLs to absolute
  const resolveUrl = (url) => {
    if (url.startsWith('/uploads/')) return `http://localhost:3000${url}`;
    return url;
  };

  const prev = (e) => { e.stopPropagation(); setCurrent(i => (i - 1 + imgList.length) % imgList.length); };
  const next = (e) => { e.stopPropagation(); setCurrent(i => (i + 1) % imgList.length); };

  return (
    <div
      className="image-slider"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}
    >
      <div style={{
        display: 'flex',
        transition: 'transform 0.4s cubic-bezier(0.25, 0.1, 0.25, 1)',
        transform: `translateX(-${current * 100}%)`,
        height: '100%'
      }}>
        {imgList.map((img, i) => (
          <img
            key={i}
            src={resolveUrl(img)}
            alt={`${alt} - ${i + 1}`}
            style={{ minWidth: '100%', width: '100%', height: '100%', objectFit: 'cover', flexShrink: 0 }}
          />
        ))}
      </div>

      {imgList.length > 1 && isHovered && (
        <>
          <button onClick={prev} className="slider-btn slider-btn-left" aria-label="Previous image">&lsaquo;</button>
          <button onClick={next} className="slider-btn slider-btn-right" aria-label="Next image">&rsaquo;</button>
        </>
      )}

      {imgList.length > 1 && (
        <div className="slider-dots">
          {imgList.map((_, i) => (
            <span
              key={i}
              onClick={(e) => { e.stopPropagation(); setCurrent(i); }}
              className={`slider-dot ${i === current ? 'active' : ''}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

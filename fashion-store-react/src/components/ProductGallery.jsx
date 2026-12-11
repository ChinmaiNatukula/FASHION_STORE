import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getGallery } from '../data/gallery';

export default function ProductGallery({ product }) {
  const frames = getGallery(product);
  const [index, setIndex] = useState(0);
  const [zoomOrigin, setZoomOrigin] = useState(null);
  const frame = frames[index];

  // load every distinct photo of this product once, so switching views never flashes
  useEffect(() => {
    [...new Set(frames.map((f) => f.src))].forEach((src) => {
      const im = new Image();
      im.src = src;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.id]);

  const go = (delta) => setIndex((i) => (i + delta + frames.length) % frames.length);

  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight') go(1);
    if (e.key === 'ArrowLeft') go(-1);
  };

  const onMove = (e) => {
    if (frame.scale !== 1) return;
    const r = e.currentTarget.getBoundingClientRect();
    setZoomOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
  };

  const imgStyle =
    zoomOrigin && frame.scale === 1
      ? { transform: 'scale(1.9)', transformOrigin: zoomOrigin }
      : { transform: `scale(${frame.scale})`, transformOrigin: frame.origin };

  return (
    <div className="pg">
      {frames.length > 1 && (
        <div className="pg-rail" role="tablist" aria-label="Product views">
          {frames.map((f, i) => (
            <button
              key={`${f.label}-${i}`}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={f.label}
              className={`pg-thumb ${i === index ? 'active' : ''}`}
              onClick={() => setIndex(i)}
            >
              <img
                src={f.src}
                alt=""
                style={{ transform: `scale(${f.scale})`, transformOrigin: f.origin }}
              />
              <span className="pg-thumb-name">{f.label}</span>
            </button>
          ))}
        </div>
      )}

      <div
        className="pg-stage"
        tabIndex={0}
        onKeyDown={onKeyDown}
        onMouseMove={onMove}
        onMouseLeave={() => setZoomOrigin(null)}
        aria-label={`${product.name}, ${frame.label}`}
      >
        <img
          key={index}
          className="pg-img-in"
          src={frame.src}
          alt={`${product.name} – ${frame.label}`}
          style={imgStyle}
          draggable="false"
        />
        <span className="pg-label">{frame.label}</span>
        <span className="pg-count">
          {index + 1} / {frames.length}
        </span>
        {frames.length > 1 && (
          <>
            <button type="button" className="pg-arrow left" onClick={() => go(-1)} aria-label="Previous view">
              <ChevronLeft size={20} />
            </button>
            <button type="button" className="pg-arrow right" onClick={() => go(1)} aria-label="Next view">
              <ChevronRight size={20} />
            </button>
          </>
        )}
        <div className="pg-progress" aria-hidden="true">
          {frames.map((_, i) => (
            <span key={i} className={i === index ? 'on' : ''} />
          ))}
        </div>
      </div>
    </div>
  );
}

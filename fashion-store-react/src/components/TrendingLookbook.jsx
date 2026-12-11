import React from 'react';
import { Flame, Star } from 'lucide-react';

// "Trending lookbook": the best-selling products, each shown with its OWN photo.
export default function TrendingLookbook({ products, onOpenDetails }) {
  const top = [...products]
    .filter((p) => p.stock > 0)
    .sort((a, b) => (b.soldMonthly || 0) - (a.soldMonthly || 0))
    .slice(0, 5);

  if (top.length < 5) return null;

  return (
    <section className="lb" aria-label="Trending now">
      <div className="lb-head">
        <h2>
          <Flame size={20} /> Trending right now
        </h2>
        <p>Most-loved styles this month. Tap any look to see every angle.</p>
      </div>
      <div className="lb-grid">
        {top.map((p, i) => (
          <button
            key={p.id}
            type="button"
            className={`lb-tile t${i + 1}`}
            onClick={() => onOpenDetails(p)}
            aria-label={`${p.name}, ₹${p.price}`}
          >
            <img src={p.image.replace(/w=\d+/, i === 0 ? 'w=1000' : 'w=600')} alt={p.name} loading="lazy" />
            <span className="lb-rank">{String(i + 1).padStart(2, '0')}</span>
            <span className="lb-info">
              <span className="lb-cat">{p.category}</span>
              <strong>{p.name}</strong>
              <span className="lb-meta">
                ₹{p.price.toLocaleString('en-IN')}
                <em>
                  <Star size={11} fill="currentColor" /> {p.rating}
                </em>
              </span>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

import React from 'react';
import { CATEGORIES, CATEGORY_IMAGES } from '../data/mockData';

export default function CategoryBar({ selectedCategory, onSelectCategory }) {
  return (
    <section className="style-section" aria-labelledby="shop-by-style">
      <h2 id="shop-by-style" className="style-heading">Shop by style</h2>
      <nav className="style-tiles" aria-label="Shop by style">
        {CATEGORIES.map((category) => (
          <button
            key={category}
            type="button"
            className={`style-tile ${selectedCategory === category ? 'active' : ''}`}
            onClick={() => onSelectCategory(category)}
            aria-pressed={selectedCategory === category}
          >
            <span className="style-tile-img">
              <img src={CATEGORY_IMAGES[category]} alt="" loading="lazy" />
            </span>
            <span className="style-tile-name">{category === 'All' ? 'All styles' : category}</span>
          </button>
        ))}
      </nav>
    </section>
  );
}

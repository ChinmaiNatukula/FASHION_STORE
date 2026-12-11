import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Sparkles, ArrowRight } from 'lucide-react';
import { HERO_SLIDES } from '../data/mockData';

const AUTOPLAY_MS = 5500;
const sharp = (url, w) => url.replace(/w=\d+/, `w=${w}`);

export default function HeroSlider({ onSelectCategory }) {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef(null);
  const total = HERO_SLIDES.length;

  // load every slide photo up front so a slide never appears half-loaded while moving
  useEffect(() => {
    HERO_SLIDES.forEach((s) => {
      const im = new Image();
      im.src = sharp(s.image, 1400);
      const im2 = new Image();
      im2.src = sharp(s.image, 700);
    });
  }, []);

  useEffect(() => {
    if (paused) return undefined;
    const t = setTimeout(() => setCurrent((c) => (c + 1) % total), AUTOPLAY_MS);
    return () => clearTimeout(t);
  }, [current, paused, total]);

  const go = (delta) => setCurrent((c) => (c + delta + total) % total);

  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight') go(1);
    if (e.key === 'ArrowLeft') go(-1);
  };

  const onTouchEnd = (e) => {
    if (touchX.current == null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
    touchX.current = null;
  };

  return (
    <section
      className="hs"
      tabIndex={0}
      onKeyDown={onKeyDown}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={onTouchEnd}
      aria-roledescription="carousel"
      aria-label="Featured collections"
    >
      {HERO_SLIDES.map((slide, i) => {
        const state = i === current ? 'is-active' : '';
        return (
          <div key={slide.id} className={`hs-slide ${state}`} aria-hidden={i !== current}>
            {/* soft blurred backdrop made from the same photo */}
            <img className="hs-bg" src={sharp(slide.image, 700)} alt="" />
            <div className="hs-shade" />

            <div className="hs-copy">
              <span className="hs-tag">
                <Sparkles size={13} /> {slide.tag}
              </span>
              <h2>{slide.title}</h2>
              <p>{slide.subtitle}</p>
              <button type="button" className="hs-cta" onClick={() => onSelectCategory(slide.category)}>
                Explore {slide.category} <ArrowRight size={17} />
              </button>
            </div>

            {/* the full photo, framed, so nothing is cropped away */}
            <figure className="hs-frame">
              <img src={sharp(slide.image, 1400)} alt={slide.title} />
              <figcaption>{slide.category}</figcaption>
            </figure>
            <span className="hs-ghost" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
          </div>
        );
      })}

      <button type="button" className="hs-arrow left" onClick={() => go(-1)} aria-label="Previous slide">
        <ChevronLeft size={22} />
      </button>
      <button type="button" className="hs-arrow right" onClick={() => go(1)} aria-label="Next slide">
        <ChevronRight size={22} />
      </button>

      <div className="hs-nav">
        <span className="hs-counter">
          {String(current + 1).padStart(2, '0')} <i>/ {String(total).padStart(2, '0')}</i>
        </span>
        <div className="hs-segments">
          {HERO_SLIDES.map((slide, i) => (
            <button
              key={slide.id}
              type="button"
              className={`hs-seg ${i === current ? 'active' : ''} ${i < current ? 'done' : ''}`}
              onClick={() => setCurrent(i)}
              aria-label={`Go to slide ${i + 1}: ${slide.category}`}
            >
              <span className="hs-seg-name">{slide.category}</span>
              <span className="hs-seg-bar">
                <b style={i === current ? { animationDuration: `${AUTOPLAY_MS}ms`, animationPlayState: paused ? 'paused' : 'running' } : undefined} />
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

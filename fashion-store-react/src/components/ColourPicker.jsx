import React, { useEffect, useState } from 'react';
import { SWATCHES } from '../data/colourViews';
import { recolourImage } from '../utils/recolour';

// One swatch = a small picture of the SAME model wearing that colour (falls back to a colour dot).
function Swatch({ colour, active, previewSrc, isOriginal, onSelect }) {
  const [thumb, setThumb] = useState(isOriginal ? previewSrc : null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (isOriginal) { setThumb(previewSrc); return undefined; }
    let off = false;
    recolourImage(previewSrc, colour, 240).then((u) => {
      if (off) return;
      setThumb(u);
      setFailed(!u);
    });
    return () => { off = true; };
  }, [colour, previewSrc, isOriginal]);

  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      aria-label={colour}
      title={colour}
      className={`colour-swatch ${active ? 'active' : ''}`}
      onClick={() => onSelect(colour)}
    >
      {thumb || failed ? (
        <img src={thumb || previewSrc} alt="" draggable="false" />
      ) : (
        <span className="dot" style={{ background: SWATCHES[colour.toLowerCase()] || '#bdbdbd' }} />
      )}
      {failed && <span className="colour-badge" style={{ background: SWATCHES[colour.toLowerCase()] || '#bdbdbd' }} />}
      <span className="colour-cap">{colour === 'Original' ? 'Original' : colour}</span>
    </button>
  );
}

export default function ColourPicker({ colours, selected, onSelect, previewSrc, original, status }) {
  if (!colours.length) return null;
  return (
    <div className="detail-section">
      <h4>
        Selected Colour: <span className="colour-name">{selected}</span>
      </h4>
      <div className="colour-options" role="radiogroup" aria-label="Available colours">
        {colours.map((c) => (
          <Swatch key={c} colour={c} active={selected === c} previewSrc={previewSrc} isOriginal={c === original} onSelect={onSelect} />
        ))}
      </div>
      {status === 'loading' && <p className="colour-note">Applying {selected}…</p>}
      {status === 'unavailable' && (
        <p className="colour-note warn">{selected} isn’t available for this photo. Showing the original colour.</p>
      )}
    </div>
  );
}

import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';
import { MapPin, LocateFixed, Loader2, ChevronDown } from 'lucide-react';
import { formatLocation } from '../hooks/useDeliveryLocation';

// The popover is portalled and fixed-positioned because the navbar row scrolls horizontally
// and would clip an absolutely positioned child.
export default function LocationPicker({ delivery, open, onOpenChange }) {
  const { location, status, message, detect, setManual } = delivery;
  const [draft, setDraft] = useState('');
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const btnRef = useRef(null);
  const popRef = useRef(null);
  const detecting = status === 'detecting';
  const label = formatLocation(location);

  useLayoutEffect(() => {
    if (!open || !btnRef.current) return;
    const r = btnRef.current.getBoundingClientRect();
    setPos({ top: r.bottom + 8, left: Math.max(12, Math.min(r.left, window.innerWidth - 332)) });
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (popRef.current?.contains(e.target) || btnRef.current?.contains(e.target)) return;
      onOpenChange(false);
    };
    const onKey = (e) => e.key === 'Escape' && onOpenChange(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onOpenChange]);

  const submit = async (e) => {
    e.preventDefault();
    if (await setManual(draft)) {
      setDraft('');
      onOpenChange(false);
    }
  };

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        className="nav-location"
        onClick={() => onOpenChange(!open)}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        {detecting ? <Loader2 size={18} className="spin" /> : <MapPin size={18} />}
        <span className="nav-location-text">
          <small>{detecting ? 'Finding you' : 'Deliver to'}</small>
          <strong>{label || (detecting ? '…' : 'Set location')}</strong>
        </span>
        <ChevronDown size={14} />
      </button>

      {open &&
        createPortal(
          <div
            ref={popRef}
            className="loc-popover"
            style={{ top: pos.top, left: pos.left }}
            role="dialog"
            aria-label="Delivery location"
          >
            <h4>Delivery location</h4>
            {location && (
              <p className="loc-current">
                <MapPin size={14} />
                {[location.city, location.region, location.pincode].filter(Boolean).join(', ')}
              </p>
            )}

            <button type="button" className="loc-detect" onClick={detect} disabled={detecting}>
              <LocateFixed size={16} /> {detecting ? 'Finding your location…' : 'Use my current location'}
            </button>

            <form onSubmit={submit} className="loc-form">
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Enter PIN code or city"
                aria-label="PIN code or city"
              />
              <button type="submit" disabled={!draft.trim() || detecting}>
                Apply
              </button>
            </form>

            {status === 'error' && message && <p className="loc-error">{message}</p>}
          </div>,
          document.body
        )}
    </>
  );
}

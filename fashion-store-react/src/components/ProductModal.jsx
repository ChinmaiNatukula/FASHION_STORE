import React, { useState, useEffect, useMemo } from 'react';
import { X, Star, Truck, ShieldCheck, RotateCcw, ShoppingBag, Zap, Heart, MapPin, Minus, Plus, Award, Package, Flame } from 'lucide-react';
import ProductGallery from './ProductGallery';
import ColourPicker from './ColourPicker';
import ShareMenu from './ShareMenu';
import { getColours, getColourFrames } from '../data/colourViews';
import { getGallery } from '../data/gallery';
import { recolourImage } from '../utils/recolour';

function deliveryDate(days) {
  const d = new Date();
  d.setDate(d.getDate() + Number(days || 0));
  return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
}

function ProductDetail({
  product,
  onClose,
  isFavorite,
  onToggleFavorite,
  onAddToCart,
  onBuyNow,
  locationLabel,
  onOpenLocation
}) {
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] || 'M');
  const [qty, setQty] = useState(1);
  const { list: colours, original } = getColours(product);
  const [colour, setColour] = useState(original);
  const colourFrames = colour ? getColourFrames(product.id, colour) : null;
  // real photos for this colour win; otherwise the SAME photos are recoloured (garment only)
  const baseFrames = useMemo(() => getGallery(product), [product]);
  const [recoloured, setRecoloured] = useState({ colour: 'Original', map: {}, status: 'ready' });
  useEffect(() => {
    if (colour === original || colourFrames) {
      setRecoloured({ colour, map: {}, status: 'ready' });
      return undefined;
    }
    let off = false;
    setRecoloured({ colour, map: {}, status: 'loading' });
    const srcs = [...new Set(baseFrames.map((f) => f.src))];
    Promise.all(srcs.map((src) => recolourImage(src, colour))).then((out) => {
      if (off) return;
      const map = {};
      srcs.forEach((src, i) => { if (out[i]) map[src] = out[i]; });
      setRecoloured({ colour, map, status: Object.keys(map).length ? 'ready' : 'unavailable' });
    });
    return () => { off = true; };
  }, [colour, original, colourFrames, baseFrames]);
  const done = recoloured.colour === colour;
  const colourStatus = !colour || colour === original || colourFrames ? 'ready' : done ? recoloured.status : 'loading';
  const galleryProduct = colourFrames
    ? { ...product, gallery: colourFrames }
    : done && Object.keys(recoloured.map).length
      ? { ...product, gallery: baseFrames.map((f) => ({ ...f, src: recoloured.map[f.src] || f.src })) }
      : product;
  const chosenColour = colour === 'Original' ? undefined : colour;
  const withColour = () => ({
    ...product,
    image: (done && recoloured.map[baseFrames[0].src]) || product.image,
    selectedColour: chosenColour
  });
  const inStock = product.stock > 0;
  const maxQty = Math.max(1, Math.min(product.stock, 10));
  const lowStock = inStock && product.stock <= 5;
  const stockPct = Math.min(100, Math.round((product.stock / 30) * 100));
  const grade = product.rating >= 4.7 ? 'Premium Grade' : product.rating >= 4.4 ? 'Select Grade' : 'Standard Grade';

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card product-detail-modal animate-pop" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close">
          <X size={20} />
        </button>

        <div className="detail-grid">
          <ProductGallery key={`${colour}-${colourStatus}`} product={galleryProduct} />

          <div className="detail-info-col">
            <span className="detail-brand">{product.brand} • {product.category}</span>
            <h2>{product.name}</h2>

            <div className="detail-rating-bar">
              <span className="rating-badge-green">
                {product.rating} <Star size={13} fill="currentColor" />
              </span>
              <span>{product.reviewsCount.toLocaleString()} Verified Ratings & Reviews</span>
            </div>

            <div className="detail-price-box">
              <span className="detail-price">₹{product.price.toLocaleString('en-IN')}</span>
            </div>
            <p className="tax-note">Inclusive of all taxes</p>

            <ColourPicker colours={colours} selected={colour} onSelect={setColour} previewSrc={baseFrames[0].src} original={original} status={colourStatus} />

            <div className="detail-section">
              <h4>Select Size</h4>
              <div className="detail-sizes">
                {product.sizes.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    className={`detail-size-btn ${selectedSize === sz ? 'active' : ''}`}
                    onClick={() => setSelectedSize(sz)}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            <div className="qq-panel">
              <div className="qq-head">
                <span className="qq-grade"><Award size={15} /> {grade}</span>
                <span className="qq-score">
                  <Star size={13} fill="currentColor" /> {product.rating}/5 from {product.reviewsCount.toLocaleString()} buyers
                </span>
              </div>

              <div className="qq-bar" aria-label="Customer quality rating">
                <span style={{ width: `${(product.rating / 5) * 100}%` }} />
              </div>
              <div className="qq-cap">Quality — {product.material}</div>

              <div className="qq-stock">
                <div className="qq-stock-row">
                  <span><Package size={14} /> Quantity available</span>
                  <strong className={lowStock ? 'text-red' : inStock ? 'text-green' : 'text-red'}>
                    {inStock ? `${product.stock} units` : 'Out of stock'}
                  </strong>
                </div>
                <div className={`qq-bar stock ${lowStock ? 'low' : ''}`}>
                  <span style={{ width: `${inStock ? Math.max(6, stockPct) : 0}%` }} />
                </div>
                {lowStock && <div className="qq-warn"><Flame size={13} /> Only {product.stock} left, order soon</div>}
                {(product.soldWeekly > 0 || product.soldMonthly > 0) && (
                  <div className="qq-sold">
                    {product.soldWeekly || 0} sold this week · {product.soldMonthly || 0} sold this month
                  </div>
                )}
              </div>

              {inStock && (
                <div className="qq-qty">
                  <span>Quantity</span>
                  <div className="qq-stepper">
                    <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} aria-label="Decrease quantity">
                      <Minus size={15} />
                    </button>
                    <strong>{qty}</strong>
                    <button type="button" onClick={() => setQty((q) => Math.min(maxQty, q + 1))} disabled={qty >= maxQty} aria-label="Increase quantity">
                      <Plus size={15} />
                    </button>
                  </div>
                  <span className="qq-total">₹{(product.price * qty).toLocaleString('en-IN')}</span>
                </div>
              )}
            </div>

            <button type="button" className="detail-delivery" onClick={onOpenLocation}>
              <MapPin size={18} />
              <span>
                <strong>{locationLabel ? `Deliver to ${locationLabel}` : 'Set your delivery location'}</strong>
                <small>Delivery by {deliveryDate(product.deliveryDays)}</small>
              </span>
            </button>

            <div className="detail-specs">
              <div>
                <strong>Fabric / Material:</strong> {product.material}
              </div>
              <div>
                <strong>Availability:</strong>{' '}
                <span className={inStock ? 'text-green' : 'text-red'}>
                  {inStock ? `In Stock (${product.stock} units left)` : 'Currently Out of Stock'}
                </span>
              </div>
              <div>
                <strong>Description:</strong> {product.description}
              </div>
            </div>

            <div className="trust-badges">
              <div>
                <Truck size={18} />
                <span>Delivery in {product.deliveryDays} Days</span>
              </div>
              <div>
                <RotateCcw size={18} />
                <span>7-Day Easy Return</span>
              </div>
              <div>
                <ShieldCheck size={18} />
                <span>100% Authentic</span>
              </div>
            </div>

            <div className="detail-actions">
              <button
                type="button"
                className="btn-outline-cart lg"
                disabled={!inStock || colourStatus === 'loading'}
                onClick={() => {
                  onAddToCart(withColour(), selectedSize, qty);
                  onClose();
                }}
              >
                <ShoppingBag size={18} /> Add to Cart
              </button>
              <button
                type="button"
                className="btn-buy-now lg"
                disabled={!inStock || colourStatus === 'loading'}
                onClick={() => {
                  onClose();
                  onBuyNow(withColour(), selectedSize, qty);
                }}
              >
                <Zap size={18} /> Buy Now
              </button>
              <button
                type="button"
                className={`btn-fav-outline ${isFavorite ? 'active' : ''}`}
                onClick={() => onToggleFavorite(product.id)}
                aria-label={isFavorite ? 'Remove from Favorites' : 'Add to Favorites'}
              >
                <Heart size={18} fill={isFavorite ? 'currentColor' : 'none'} />
              </button>
              <ShareMenu product={product} className="btn-fav-outline" size={18} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// The wrapper keeps hooks out of the early return and resets size/gallery per product.
export default function ProductModal(props) {
  if (!props.product) return null;
  return <ProductDetail key={props.product.id} {...props} />;
}

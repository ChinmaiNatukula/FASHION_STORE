import React, { useState } from 'react';
import { getGallery } from '../data/gallery';
import ShareMenu from './ShareMenu';
import { Heart, ShoppingBag, Zap, Star, Truck, CheckCircle2, AlertCircle } from 'lucide-react';

export default function ProductCard({
  product,
  isFavorite,
  onToggleFavorite,
  onAddToCart,
  onBuyNow,
  onOpenDetails
}) {
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] || 'M');
  const inStock = product.stock > 0;
  // hover shows a close-up of the SAME product (its own photo, zoomed)
  const hover = getGallery(product)[2];

  return (
    <article className="product-card">
      <div className="product-img-wrap" onClick={() => onOpenDetails(product)}>
        <img className="pc-main" src={product.image} alt={product.name} loading="lazy" />
        {hover && (
          <img className="pc-alt" src={hover.src} alt="" style={{ transform: `scale(${hover.scale})`, transformOrigin: hover.origin }} loading="lazy" />
        )}

        <button
          type="button"
          className={`fav-float-btn ${isFavorite ? 'active' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(product.id);
          }}
          title={isFavorite ? 'Remove from Favorites' : 'Add to Favorites'}
        >
          <Heart size={17} fill={isFavorite ? 'currentColor' : 'none'} />
        </button>

        <ShareMenu product={product} className="fav-float-btn share-float-btn" />

        <div className="rating-pill">
          <span>{product.rating}</span>
          <Star size={12} fill="#f59e0b" color="#f59e0b" />
          <span className="rev-count">({product.reviewsCount})</span>
        </div>
      </div>

      <div className="product-body">
        <div className="product-meta-top">
          <span className="brand-name">{product.brand}</span>
          <span className={`stock-status ${inStock ? 'in' : 'out'}`}>
            {inStock ? (
              <>
                <CheckCircle2 size={12} /> In Stock ({product.stock})
              </>
            ) : (
              <>
                <AlertCircle size={12} /> Out of Stock
              </>
            )}
          </span>
        </div>

        <h3 className="product-title" onClick={() => onOpenDetails(product)}>
          {product.name}
        </h3>

        <div className="price-row">
          <span className="current-price">₹{product.price.toLocaleString('en-IN')}</span>
        </div>

        <div className="size-selector-row">
          <span className="size-label">Size:</span>
          <div className="size-chips">
            {product.sizes.map((size) => (
              <button
                key={size}
                type="button"
                className={`size-chip ${selectedSize === size ? 'selected' : ''}`}
                onClick={() => setSelectedSize(size)}
              >
                {size}
              </button>
            ))}
          </div>
        </div>

        <div className="delivery-info">
          <Truck size={14} />
          <span>Free Delivery in {product.deliveryDays} Days</span>
        </div>

        <div className="product-card-actions">
          <button
            type="button"
            className="btn-outline-cart"
            disabled={!inStock}
            onClick={() => onAddToCart(product, selectedSize)}
          >
            <ShoppingBag size={15} /> Add to Cart
          </button>
          <button
            type="button"
            className="btn-buy-now"
            disabled={!inStock}
            onClick={() => onBuyNow(product, selectedSize)}
          >
            <Zap size={15} /> Buy Now
          </button>
        </div>
      </div>
    </article>
  );
}

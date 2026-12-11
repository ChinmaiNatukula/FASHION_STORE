import React from 'react';
import { X, Trash2, Plus, Minus, ShoppingBag, Heart, ArrowRight } from 'lucide-react';

export default function CartDrawer({
  isOpen,
  mode, // 'cart' | 'favorites'
  onClose,
  cart,
  onUpdateQty,
  onRemoveCart,
  favorites,
  products,
  onToggleFavorite,
  onMoveFavToCart,
  onProceedCheckout
}) {
  if (!isOpen) return null;

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const favoriteProducts = products.filter((p) => favorites.includes(p.id));

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <div className="drawer-panel animate-slide-left" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <h3>
            {mode === 'cart' ? (
              <>
                <ShoppingBag size={20} /> Your Shopping Bag ({cart.length})
              </>
            ) : (
              <>
                <Heart size={20} /> Your Wishlist ({favoriteProducts.length})
              </>
            )}
          </h3>
          <button type="button" className="modal-close-btn static" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {mode === 'cart' ? (
          <>
            <div className="drawer-body">
              {cart.length === 0 ? (
                <div className="empty-state">
                  <ShoppingBag size={44} />
                  <h4>Your bag is empty</h4>
                  <p>Add Sarees, Kurtis, or Lehengas to start your order.</p>
                </div>
              ) : (
                cart.map((item) => (
                  <div key={`${item.id}-${item.selectedSize}-${item.selectedColour || ''}`} className="cart-item-row">
                    <img src={item.image} alt={item.name} />
                    <div className="cart-item-info">
                      <h4>{item.name}</h4>
                      {item.selectedColour && <span className="cart-colour">Colour: {item.selectedColour}</span>}
                      <span className="cart-size">Size: {item.selectedSize}</span>
                      <div className="cart-price">₹{(item.price * item.qty).toLocaleString('en-IN')}</div>
                      <div className="qty-controls">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, item.selectedSize, -1, item.selectedColour)}
                        >
                          <Minus size={13} />
                        </button>
                        <span>{item.qty}</span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, item.selectedSize, 1, item.selectedColour)}
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="remove-item-btn"
                      onClick={() => onRemoveCart(item.id, item.selectedSize, item.selectedColour)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="drawer-footer">
                <div className="subtotal-row">
                  <span>Total Amount</span>
                  <strong>₹{subtotal.toLocaleString('en-IN')}</strong>
                </div>
                <button
                  type="button"
                  className="btn-primary-gradient full-width"
                  onClick={onProceedCheckout}
                >
                  Proceed to Checkout <ArrowRight size={17} />
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="drawer-body">
            {favoriteProducts.length === 0 ? (
              <div className="empty-state">
                <Heart size={44} />
                <h4>No favorites saved yet</h4>
                <p>Tap the heart icon on any item to save it here.</p>
              </div>
            ) : (
              favoriteProducts.map((prod) => (
                <div key={prod.id} className="cart-item-row">
                  <img src={prod.image} alt={prod.name} />
                  <div className="cart-item-info">
                    <h4>{prod.name}</h4>
                    <div className="cart-price">₹{prod.price.toLocaleString('en-IN')}</div>
                    <button
                      type="button"
                      className="btn-outline-cart sm"
                      disabled={prod.stock === 0}
                      onClick={() => onMoveFavToCart(prod)}
                    >
                      Move to Bag
                    </button>
                  </div>
                  <button
                    type="button"
                    className="remove-item-btn"
                    onClick={() => onToggleFavorite(prod.id)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

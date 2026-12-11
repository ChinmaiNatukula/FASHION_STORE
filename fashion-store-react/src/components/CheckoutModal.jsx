import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Tag,
  CreditCard,
  Smartphone,
  Banknote,
  Building2,
  MapPin,
  CheckCircle2,
  Package,
  Lock,
  ShieldCheck,
  Truck,
  RotateCcw,
  Zap,
  ShoppingBag,
  Check,
  Sparkles,
  Loader2
} from 'lucide-react';

const PAY_OPTIONS = [
  { label: 'UPI (PhonePe / GPay)', short: 'UPI', icon: Smartphone, sub: 'Pay instantly with any UPI app', badge: 'Fastest', tone: 'violet' },
  { label: 'Credit / Debit Card', short: 'Card', icon: CreditCard, sub: 'Visa, Mastercard, RuPay', badge: 'Popular', tone: 'pink' },
  { label: 'Net Banking / Paytm', short: 'Net Banking', icon: Building2, sub: 'All major banks supported', badge: '', tone: 'blue' },
  { label: 'Cash on Delivery (COD)', short: 'COD', icon: Banknote, sub: 'Pay when your order arrives', badge: 'No advance', tone: 'green' }
];

const BANKS = ['State Bank of India', 'HDFC Bank', 'ICICI Bank', 'Axis Bank', 'Kotak Mahindra Bank', 'Paytm Wallet'];

const addressFromUser = (user) => ({
  fullName: user.name || '',
  phone: user.phone || '',
  email: user.email || '',
  street1: user.street1 || '',
  street2: user.street2 || '',
  hometown: user.city || '',
  state: user.state || 'Telangana',
  pincode: user.pincode || ''
});

export default function CheckoutModal({ isOpen, onClose, items: itemsProp, user, onCompleteOrder }) {
  const items = itemsProp || [];
  const [couponCode, setCouponCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [couponMsg, setCouponMsg] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('UPI (PhonePe / GPay)');
  const [orderPlaced, setOrderPlaced] = useState(null);
  const [payError, setPayError] = useState('');
  const [processing, setProcessing] = useState(false);
  const [pay, setPay] = useState({ upi: '', cardNo: '', cardName: '', expiry: '', cvv: '', bank: BANKS[0] });
  const [address, setAddress] = useState(addressFromUser(user));

  // every time checkout opens: fresh form, pre-filled from the customer's saved profile
  useEffect(() => {
    if (isOpen) {
      setAddress(addressFromUser(user));
      setOrderPlaced(null);
      setCouponCode('');
      setDiscount(0);
      setCouponMsg('');
      setPayError('');
      setProcessing(false);
      setPay({ upi: '', cardNo: '', cardName: user.name || '', expiry: '', cvv: '', bank: BANKS[0] });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  if (!isOpen || items.length === 0) return null;

  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const finalAmount = Math.max(0, subtotal - discount);
  const etaDays = Math.max(...items.map((i) => i.deliveryDays || 3));
  const isBuyNow = items.length === 1 && items[0].buyNow;
  const hasSavedAddress = Boolean(user.street1 && user.pincode);

  const closeAll = (openTracker) => {
    setOrderPlaced(null);
    onClose(openTracker);
  };

  const handleApplyCoupon = () => {
    const code = couponCode.trim().toUpperCase();
    if (code === 'FASHION20') {
      const disc = Math.round(subtotal * 0.2);
      setDiscount(disc);
      setCouponMsg(`Coupon FASHION20 applied! You saved ₹${disc.toLocaleString('en-IN')}.`);
    } else if (code === 'FIRST500') {
      const disc = Math.min(500, subtotal);
      setDiscount(disc);
      setCouponMsg(`Coupon FIRST500 applied! Flat ₹${disc} off.`);
    } else {
      setDiscount(0);
      setCouponMsg('Invalid code. Try FASHION20 (20% OFF) or FIRST500 (₹500 OFF).');
    }
  };

  const handlePlaceOrder = (e) => {
    e.preventDefault();
    if (processing) return;
    if (!/^\d{6}$/.test(address.pincode.trim())) return setPayError('Enter a valid 6-digit PIN code.');
    if (paymentMethod.startsWith('UPI') && !/^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(pay.upi.trim()))
      return setPayError('Enter a valid UPI ID, e.g. name@okaxis');
    if (paymentMethod.startsWith('Credit')) {
      if (!/^\d{12,19}$/.test(pay.cardNo.replace(/\s/g, ''))) return setPayError('Enter a valid card number.');
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(pay.expiry)) return setPayError('Enter card expiry as MM/YY.');
      if (!/^\d{3,4}$/.test(pay.cvv)) return setPayError('Enter a valid CVV.');
    }
    setPayError('');
    const newOrder = {
      id: `ORD-${Math.floor(10000 + Math.random() * 90000)}`,
      customerName: address.fullName,
      customerEmail: address.email,
      userEmail: user.email,
      customerPhone: address.phone,
      source: items.length === 1 && items[0].buyNow ? 'Buy Now' : 'Cart Checkout',
      items: items.map((i) => ({
        productId: i.id,
        name: i.name,
        brand: i.brand,
        category: i.category,
        image: i.image,
        deliveryDays: i.deliveryDays,
        qty: i.qty,
        size: i.selectedSize,
        colour: i.selectedColour,
        price: i.price
      })),
      total: finalAmount,
      paymentMethod,
      trackingId: `TRK${Math.floor(10000000 + Math.random() * 90000000)}`,
      subtotal,
      discount,
      couponCode: discount > 0 ? couponCode.trim().toUpperCase() : '',
      placedAt: new Date().toLocaleString('en-IN'),
      status: 'Order Confirmed & Packed',
      orderDate: new Date().toISOString().slice(0, 10),
      deliveryDays: Math.max(...items.map((i) => i.deliveryDays || 3)),
      estimatedDelivery: `In ${Math.max(...items.map((i) => i.deliveryDays || 3))} Days`,
      courier: 'Assigned: Vikram Rao (Express Logistics • +91 91234 56780)',
      address: `${address.street1}, ${address.street2 ? address.street2 + ', ' : ''}${address.hometown}, ${address.state} - ${address.pincode} (Ph: ${address.phone})`
    };

    setProcessing(true);
    setTimeout(() => {
      onCompleteOrder(newOrder);
      setOrderPlaced(newOrder);
      setProcessing(false);
    }, 1100);
  };

  const stepper = (
    <div className="co-stepper">
      <div className="co-step done"><span><CheckCircle2 size={16} /></span> Review Item</div>
      <i className="done" />
      <div className={`co-step ${orderPlaced ? 'done' : 'active'}`}>
        <span>{orderPlaced ? <CheckCircle2 size={16} /> : 2}</span> Address &amp; Payment
      </div>
      <i className={orderPlaced ? 'done' : ''} />
      <div className={`co-step ${orderPlaced ? 'active' : ''}`}>
        <span>{orderPlaced ? <CheckCircle2 size={16} /> : 3}</span> Order Placed
      </div>
    </div>
  );

  const inp = (key, label, props = {}) => (
    <div className="input-group">
      <label>{label}</label>
      <input value={address[key]} onChange={(e) => setAddress({ ...address, [key]: e.target.value })} {...props} />
    </div>
  );

  return (
    <div className="checkout-page">
      <div className="co-topbar">
        <button type="button" className="co-back" onClick={() => closeAll(false)}>
          <ArrowLeft size={18} /> {orderPlaced ? 'Continue Shopping' : 'Back to Shopping'}
        </button>
        <div className="co-brand">Fashion Store</div>
        <div className="co-secure">
          <Lock size={15} /> Secure Checkout
        </div>
      </div>

      <div className="co-body">
        {stepper}

        {orderPlaced ? (
          <div className="co-success">
            <div className="co-confetti" aria-hidden="true">
              {Array.from({ length: 14 }).map((_, i) => (
                <span key={i} style={{ left: `${(i * 7) % 100}%`, animationDelay: `${(i % 7) * 0.12}s` }} />
              ))}
            </div>
            <div className="success-icon-ring">
              <CheckCircle2 size={56} />
            </div>
            <h2>Your Order Has Been Successful!</h2>
            <p className="co-success-sub">
              Thank you, {orderPlaced.customerName.split(' ')[0]}! Order ID <strong>{orderPlaced.id}</strong> • Paid via{' '}
              <strong>{orderPlaced.paymentMethod}</strong>
            </p>

            <div className="co-success-grid">
              <div className="co-card">
                <h3>Delivery &amp; Tracking</h3>
                <div className="co-kv"><span>Delivering To</span><strong>{orderPlaced.address}</strong></div>
                <div className="co-kv"><span>Expected Delivery</span><strong>{orderPlaced.estimatedDelivery}</strong></div>
                <div className="co-kv"><span>Tracking ID</span><strong>{orderPlaced.trackingId}</strong></div>
                <div className="co-kv"><span>Courier Partner</span><strong>{orderPlaced.courier}</strong></div>
                <div className="success-mini-timeline">
                  {['Confirmed & Packed', 'Shipped', 'Out for Delivery', 'Delivered'].map((st, i) => (
                    <div key={st} className={i === 0 ? 'done' : ''}>
                      <CheckCircle2 size={14} /> {st}
                    </div>
                  ))}
                </div>
              </div>

              <div className="co-card">
                <h3>Order Details</h3>
                {orderPlaced.items.map((it, idx) => (
                  <div key={idx} className="success-item-row">
                    {it.image && <img src={it.image} alt={it.name} />}
                    <div>
                      <strong>{it.name}</strong>
                      <small>
                        {it.colour ? `${it.colour}, ` : ''}Size {it.size} • Qty {it.qty}
                      </small>
                    </div>
                    <span>₹{(it.price * it.qty).toLocaleString('en-IN')}</span>
                  </div>
                ))}
                <div className="success-bill-row">
                  <span>Item Total</span>
                  <span>₹{orderPlaced.subtotal.toLocaleString('en-IN')}</span>
                </div>
                {orderPlaced.discount > 0 && (
                  <div className="success-bill-row">
                    <span>Coupon ({orderPlaced.couponCode})</span>
                    <span className="text-green">- ₹{orderPlaced.discount.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="success-bill-row">
                  <span>Delivery</span>
                  <span className="text-green">FREE</span>
                </div>
                <div className="success-bill-row total">
                  <span>Total Paid</span>
                  <strong>₹{orderPlaced.total.toLocaleString('en-IN')}</strong>
                </div>
              </div>
            </div>

            <div className="co-success-actions">
              <button type="button" className="btn-primary-gradient" onClick={() => closeAll(true)}>
                <Package size={18} /> Track Order Live
              </button>
              <button type="button" className="co-ghost" onClick={() => closeAll(false)}>
                <ShoppingBag size={18} /> Continue Shopping
              </button>
            </div>
          </div>
        ) : (
          <>
          <header className="co-hero">
            <h1>Just a few details and it&rsquo;s yours.</h1>
            <p>
              {items.length} {items.length === 1 ? 'item' : 'items'} reserved for you &middot; free delivery in about {etaDays} days &middot; easy 7-day returns
            </p>
          </header>
          <form onSubmit={handlePlaceOrder} className="co-layout">
            <div className="co-main">
              {isBuyNow && (
                <div className="co-buynow-tag">
                  <Zap size={14} /> Express Buy Now checkout — one item, one step
                </div>
              )}

              <section className="co-card co-card-address">
                <div className="co-card-head">
                  <span className="co-num">1</span>
                  <h3>
                    <MapPin size={18} /> Delivery Address
                  </h3>
                  {hasSavedAddress && (
                    <button type="button" className="co-link" onClick={() => setAddress(addressFromUser(user))}>
                      Use saved profile address
                    </button>
                  )}
                </div>

                <div className="form-2col">
                  {inp('fullName', 'Full Name *', { type: 'text', required: true })}
                  {inp('phone', 'Phone Number *', { type: 'tel', required: true, placeholder: '+91 98765 43210' })}
                </div>
                {inp('email', 'Email Address *', { type: 'email', required: true })}
                <div className="form-2col mt-10">
                  {inp('street1', 'Street Line 1 / House No *', { type: 'text', required: true, placeholder: 'Flat 301, Lotus Residency' })}
                  {inp('street2', 'Landmark / Area', { type: 'text', placeholder: 'Road No. 4, Near Metro' })}
                </div>
                <div className="form-3col">
                  {inp('hometown', 'City *', { type: 'text', required: true, placeholder: 'Hyderabad' })}
                  {inp('state', 'State *', { type: 'text', required: true })}
                  {inp('pincode', 'PIN Code *', { type: 'text', required: true, inputMode: 'numeric', maxLength: 6, placeholder: '500072' })}
                </div>
              </section>

              <section className="co-card co-card-pay">
                <div className="co-card-head">
                  <span className="co-num">2</span>
                  <h3>
                    <CreditCard size={18} /> Payment Method
                  </h3>
                </div>

                <div className="co-pay-grid">
                  {PAY_OPTIONS.map((opt, idx) => {
                    const IconComp = opt.icon;
                    const active = paymentMethod === opt.label;
                    return (
                      <button
                        key={opt.label}
                        type="button"
                        className={`co-tile tone-${opt.tone} ${active ? 'active' : ''}`}
                        style={{ '--i': idx }}
                        onClick={() => {
                          setPaymentMethod(opt.label);
                          setPayError('');
                        }}
                      >
                        {opt.badge && <em className="co-tile-badge">{opt.badge}</em>}
                        <span className="co-tile-icon">
                          <IconComp size={22} />
                        </span>
                        <strong>{opt.short}</strong>
                        <small>{opt.sub}</small>
                        <span className="co-tile-check">
                          <Check size={13} strokeWidth={3} />
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="co-pay-panel" key={paymentMethod}>
                  {paymentMethod.startsWith('UPI') && (
                    <div className="co-pay-fields">
                      <div className="co-upi-apps">
                        {['PhonePe', 'GPay', 'Paytm', 'BHIM'].map((a) => (
                          <span key={a}>{a}</span>
                        ))}
                      </div>
                      <input
                        type="text"
                        placeholder="Enter your UPI ID (e.g. name@okaxis)"
                        value={pay.upi}
                        onChange={(e) => setPay({ ...pay, upi: e.target.value })}
                      />
                    </div>
                  )}
                  {paymentMethod.startsWith('Credit') && (
                    <div className="co-pay-fields">
                      <div className="co-cardview">
                        <div className="co-cardview-top">
                          <span className="co-chip" />
                          <CreditCard size={26} />
                        </div>
                        <div className="co-cardview-no">{pay.cardNo || '•••• •••• •••• ••••'}</div>
                        <div className="co-cardview-bot">
                          <span>
                            <small>CARD HOLDER</small>
                            {pay.cardName || 'YOUR NAME'}
                          </span>
                          <span>
                            <small>EXPIRES</small>
                            {pay.expiry || 'MM/YY'}
                          </span>
                        </div>
                      </div>
                      <div className="card-fields">
                        <input
                          type="text"
                          inputMode="numeric"
                          placeholder="Card number"
                          maxLength={23}
                          value={pay.cardNo}
                          onChange={(e) =>
                            setPay({
                              ...pay,
                              cardNo: e.target.value.replace(/[^\d]/g, '').replace(/(.{4})/g, '$1 ').trim()
                            })
                          }
                        />
                        <input
                          type="text"
                          placeholder="Name on card"
                          value={pay.cardName}
                          onChange={(e) => setPay({ ...pay, cardName: e.target.value })}
                        />
                        <input
                          type="text"
                          placeholder="MM/YY"
                          maxLength={5}
                          value={pay.expiry}
                          onChange={(e) => {
                            let v = e.target.value.replace(/[^\d]/g, '').slice(0, 4);
                            if (v.length > 2) v = `${v.slice(0, 2)}/${v.slice(2)}`;
                            setPay({ ...pay, expiry: v });
                          }}
                        />
                        <input
                          type="password"
                          inputMode="numeric"
                          placeholder="CVV"
                          maxLength={4}
                          value={pay.cvv}
                          onChange={(e) => setPay({ ...pay, cvv: e.target.value.replace(/[^\d]/g, '') })}
                        />
                      </div>
                    </div>
                  )}
                  {paymentMethod.startsWith('Net') && (
                    <div className="co-pay-fields">
                      <select value={pay.bank} onChange={(e) => setPay({ ...pay, bank: e.target.value })}>
                        {BANKS.map((b) => (
                          <option key={b}>{b}</option>
                        ))}
                      </select>
                    </div>
                  )}
                  {paymentMethod.startsWith('Cash') && (
                    <div className="co-pay-fields note">
                      <Sparkles size={16} /> Pay in cash or UPI to our delivery partner when the order arrives. No extra charges.
                    </div>
                  )}
                </div>
              </section>
            </div>

            <aside className="co-summary">
              <h3>Order Summary</h3>
              <div className="co-items">
                {items.map((item) => (
                  <div key={`${item.id}-${item.selectedSize}-${item.selectedColour || ''}`} className="co-item">
                    <div className="co-item-img">
                      <img src={item.image} alt={item.name} />
                      <b>{item.qty}</b>
                    </div>
                    <div className="co-item-info">
                      <strong>{item.name}</strong>
                      <small>
                        {item.brand} • {item.selectedColour ? `${item.selectedColour}, ` : ''}Size {item.selectedSize}
                      </small>
                    </div>
                    <span>₹{(item.price * item.qty).toLocaleString('en-IN')}</span>
                  </div>
                ))}
              </div>

              <div className="coupon-box">
                <label>
                  <Tag size={14} /> Have a coupon? Try <strong>FASHION20</strong> or <strong>FIRST500</strong>
                </label>
                <div className="coupon-input-row">
                  <input
                    type="text"
                    placeholder="Enter promo code"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                  />
                  <button type="button" onClick={handleApplyCoupon}>
                    Apply
                  </button>
                </div>
                {couponMsg && <p className="coupon-feedback">{couponMsg}</p>}
              </div>

              <div className="bill-breakdown">
                <div>
                  <span>Item Total</span>
                  <span>₹{subtotal.toLocaleString('en-IN')}</span>
                </div>
                <div>
                  <span>Coupon Discount</span>
                  <span className="text-green">- ₹{discount.toLocaleString('en-IN')}</span>
                </div>
                <div>
                  <span>Delivery Charges</span>
                  <span className="text-green">FREE</span>
                </div>
                <div className="grand-total">
                  <span>Payable Total</span>
                  <strong>₹{finalAmount.toLocaleString('en-IN')}</strong>
                </div>
              </div>

              <div className="co-eta">
                <Truck size={16} /> Estimated delivery in <strong>{etaDays} days</strong>
              </div>

              {payError && <p className="co-error">{payError}</p>}

              <button type="submit" className={`co-pay-btn ${processing ? 'loading' : ''}`} disabled={processing}>
                {processing ? (
                  <>
                    <Loader2 size={18} className="spin" /> Processing payment…
                  </>
                ) : (
                  <>
                    <Lock size={17} /> Confirm &amp; Pay ₹{finalAmount.toLocaleString('en-IN')}
                  </>
                )}
              </button>

              <div className="co-trust">
                <span><ShieldCheck size={14} /> Secure payments</span>
                <span><RotateCcw size={14} /> 7-day returns</span>
                <span><Truck size={14} /> Free delivery</span>
              </div>
            </aside>
          </form>
          </>
        )}
      </div>
    </div>
  );
}

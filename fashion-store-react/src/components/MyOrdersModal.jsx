import React, { useMemo, useState } from 'react';
import {
  X,
  Package,
  CheckCircle2,
  XCircle,
  ChevronDown,
  MapPin,
  CreditCard,
  Truck,
  Search,
  ShoppingBag,
  Receipt,
  Wallet,
  Hourglass,
  PackageCheck,
  Box,
  Navigation,
  CalendarDays
} from 'lucide-react';

const STEPS = [
  { label: 'Packed', icon: Box },
  { label: 'Shipped', icon: Truck },
  { label: 'Out for Delivery', icon: Navigation },
  { label: 'Delivered', icon: PackageCheck }
];

const stepIndex = (status) => {
  if (status.includes('Delivered')) return 3;
  if (status.includes('Out for Delivery')) return 2;
  if (status.includes('Shipped')) return 1;
  return 0;
};

const FILTERS = ['All', 'Active', 'Delivered', 'Cancelled'];

const isCancelled = (o) => o.status.includes('Cancelled');
const isDelivered = (o) => o.status.includes('Delivered');

export default function MyOrdersModal({ isOpen, onClose, orders, user, onTrackOrders }) {
  const [openId, setOpenId] = useState(null);
  const [filter, setFilter] = useState('All');
  const [query, setQuery] = useState('');

  const stats = useMemo(() => {
    const live = orders.filter((o) => !isCancelled(o));
    return {
      total: orders.length,
      active: orders.filter((o) => !isCancelled(o) && !isDelivered(o)).length,
      delivered: orders.filter(isDelivered).length,
      spent: live.reduce((s, o) => s + o.total, 0)
    };
  }, [orders]);

  if (!isOpen) return null;

  const counts = {
    All: stats.total,
    Active: stats.active,
    Delivered: stats.delivered,
    Cancelled: orders.filter(isCancelled).length
  };

  const q = query.trim().toLowerCase();
  const filtered = orders.filter((o) => {
    if (filter === 'Cancelled' && !isCancelled(o)) return false;
    if (filter === 'Delivered' && !isDelivered(o)) return false;
    if (filter === 'Active' && (isCancelled(o) || isDelivered(o))) return false;
    if (!q) return true;
    return (
      o.id.toLowerCase().includes(q) ||
      (o.trackingId || '').toLowerCase().includes(q) ||
      o.items.some((i) => i.name.toLowerCase().includes(q))
    );
  });

  const initial = (user.name || '?').trim().charAt(0).toUpperCase();

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="mo-modal animate-pop" onClick={(e) => e.stopPropagation()}>
        {/* ---------- hero header ---------- */}
        <div className="mo-hero">
          <button type="button" className="mo-close" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
          <div className="mo-hero-user">
            <div className="mo-avatar">{initial}</div>
            <div>
              <h2>My Orders</h2>
              <p>
                {user.name} • {user.email}
              </p>
            </div>
          </div>

          <div className="mo-stats">
            <div className="mo-stat" style={{ '--d': '0.05s' }}>
              <Receipt size={18} />
              <strong>{stats.total}</strong>
              <span>Total Orders</span>
            </div>
            <div className="mo-stat" style={{ '--d': '0.12s' }}>
              <Hourglass size={18} />
              <strong>{stats.active}</strong>
              <span>In Progress</span>
            </div>
            <div className="mo-stat" style={{ '--d': '0.19s' }}>
              <PackageCheck size={18} />
              <strong>{stats.delivered}</strong>
              <span>Delivered</span>
            </div>
            <div className="mo-stat" style={{ '--d': '0.26s' }}>
              <Wallet size={18} />
              <strong>₹{stats.spent.toLocaleString('en-IN')}</strong>
              <span>Total Spent</span>
            </div>
          </div>
        </div>

        {/* ---------- toolbar ---------- */}
        <div className="mo-toolbar">
          <div className="mo-search">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search by order ID, tracking ID or product"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="mo-tabs">
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                className={filter === f ? 'active' : ''}
                onClick={() => setFilter(f)}
              >
                {f}
                <em>{counts[f]}</em>
              </button>
            ))}
          </div>
        </div>

        {/* ---------- list ---------- */}
        <div className="mo-list">
          {filtered.length === 0 ? (
            <div className="mo-empty">
              <div className="mo-empty-icon">
                <Package size={40} />
              </div>
              <h4>
                {orders.length === 0
                  ? 'You have not placed any orders yet'
                  : q
                  ? 'No orders match your search'
                  : `No ${filter.toLowerCase()} orders`}
              </h4>
              <p>{orders.length === 0 ? 'Pick something you love and tap Buy Now!' : 'Try another filter.'}</p>
              {orders.length === 0 && (
                <button type="button" className="mo-btn primary" onClick={onClose}>
                  <ShoppingBag size={16} /> Start Shopping
                </button>
              )}
            </div>
          ) : (
            filtered.map((order, idx) => {
              const cancelled = isCancelled(order);
              const active = stepIndex(order.status);
              const delivered = !cancelled && active === 3;
              const expanded = openId === order.id;
              const subtotal = order.subtotal ?? order.items.reduce((s, i) => s + i.price * i.qty, 0);
              const discount = order.discount ?? Math.max(0, subtotal - order.total);
              const shown = order.items.slice(0, 3);
              const extra = order.items.length - shown.length;
              const tone = cancelled ? 'cancelled' : delivered ? 'delivered' : 'active';

              return (
                <article
                  key={order.id}
                  className={`mo-card ${tone} ${expanded ? 'open' : ''}`}
                  style={{ '--i': idx }}
                >
                  <span className="mo-ribbon" />

                  <div className="mo-card-top">
                    <div className="mo-thumbs">
                      {shown.map((it, k) =>
                        it.image ? (
                          <img key={k} src={it.image} alt={it.name} style={{ '--k': k }} />
                        ) : (
                          <div key={k} className="mo-thumb-ph" style={{ '--k': k }}>
                            <ShoppingBag size={18} />
                          </div>
                        )
                      )}
                      {extra > 0 && <div className="mo-thumb-more">+{extra}</div>}
                    </div>

                    <div className="mo-card-info">
                      <div className="mo-card-ids">
                        <span className="mo-id">{order.id}</span>
                        {order.source && <span className="mo-source">{order.source}</span>}
                      </div>
                      <h4>{order.items.map((i) => `${i.name} (×${i.qty})`).join(', ')}</h4>
                      <small>
                        <CalendarDays size={12} /> Placed on {order.orderDate}
                        {order.trackingId ? ` • Tracking: ${order.trackingId}` : ''}
                      </small>
                    </div>

                    <div className="mo-card-right">
                      <div className="mo-amount">₹{order.total.toLocaleString('en-IN')}</div>
                      <span className={`mo-badge ${tone}`}>
                        <i /> {order.status}
                      </span>
                    </div>
                  </div>

                  {cancelled ? (
                    <div className="mo-cancelled">
                      <XCircle size={20} />
                      <div>
                        <strong>Order Cancelled</strong>
                        <span>
                          {order.cancelReason ? `Reason: ${order.cancelReason}` : 'This order was cancelled.'}
                          {order.cancelledAt ? ` • ${order.cancelledAt}` : ''}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="mo-progress" style={{ '--pct': `${(active / (STEPS.length - 1)) * 100}%` }}>
                      <div className="mo-progress-line">
                        <span />
                      </div>
                      {STEPS.map((s, i) => {
                        const Icon = s.icon;
                        return (
                          <div
                            key={s.label}
                            className={`mo-pstep ${i < active ? 'done' : ''} ${i === active ? 'current' : ''}`}
                          >
                            <div className="mo-pdot">
                              {i <= active ? <CheckCircle2 size={16} /> : <Icon size={15} />}
                            </div>
                            <span>{s.label}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {!cancelled && !delivered && order.estimatedDelivery && (
                    <div className="mo-eta">
                      <Truck size={14} /> Arriving <strong>{order.estimatedDelivery}</strong>
                    </div>
                  )}

                  <div className="mo-actions">
                    <button
                      type="button"
                      className="mo-btn ghost"
                      onClick={() => setOpenId(expanded ? null : order.id)}
                    >
                      <ChevronDown size={16} className="mo-chev" />
                      {expanded ? 'Hide Details' : 'View Details'}
                    </button>
                    <button type="button" className="mo-btn primary" onClick={onTrackOrders}>
                      <Truck size={16} /> Track / Cancel
                    </button>
                  </div>

                  <div className={`mo-expand ${expanded ? 'show' : ''}`}>
                    <div className="mo-expand-inner">
                      <div className="mo-items">
                        {order.items.map((it, k) => (
                          <div key={k} className="mo-item">
                            {it.image && <img src={it.image} alt={it.name} />}
                            <div>
                              <strong>{it.name}</strong>
                              <small>
                                {it.brand ? `${it.brand} • ` : ''}
                                {it.colour ? `${it.colour}, ` : ''}Size {it.size} • Qty {it.qty}
                              </small>
                            </div>
                            <span>₹{(it.price * it.qty).toLocaleString('en-IN')}</span>
                          </div>
                        ))}
                      </div>

                      <div className="mo-bill">
                        <div>
                          <span>Item Total</span>
                          <span>₹{subtotal.toLocaleString('en-IN')}</span>
                        </div>
                        {discount > 0 && (
                          <div>
                            <span>Discount{order.couponCode ? ` (${order.couponCode})` : ''}</span>
                            <span className="text-green">- ₹{discount.toLocaleString('en-IN')}</span>
                          </div>
                        )}
                        <div>
                          <span>Delivery</span>
                          <span className="text-green">FREE</span>
                        </div>
                        <div className="total">
                          <span>Total Paid</span>
                          <strong>₹{order.total.toLocaleString('en-IN')}</strong>
                        </div>
                      </div>

                      <div className="mo-info">
                        <div>
                          <CreditCard size={16} />
                          <span>
                            <small>Payment</small>
                            {order.paymentMethod}
                          </span>
                        </div>
                        <div>
                          <Truck size={16} />
                          <span>
                            <small>Courier Partner</small>
                            {order.courier}
                          </span>
                        </div>
                        <div>
                          <MapPin size={16} />
                          <span>
                            <small>Delivery Address</small>
                            {order.address}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

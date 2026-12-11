import React, { useMemo, useState } from 'react';
import {
  X, Package, Truck, CheckCircle2, UserCheck, MapPin, XCircle, ChevronRight,
  Box, Navigation, PackageCheck, CalendarDays, CreditCard, Hash, Phone, ShoppingBag,
  Search, Copy, Check, Download, RotateCcw, ChevronDown, Info, Wallet, ShieldCheck, Repeat, Receipt
} from 'lucide-react';

const CANCEL_REASONS = [
  'Ordered by mistake',
  'Found a better price',
  'Want to change size / colour',
  'Delivery is taking too long',
  'Other'
];

const STEPS = [
  { label: 'Confirmed & Packed', icon: Box },
  { label: 'Shipped', icon: Truck },
  { label: 'Out for Delivery', icon: Navigation },
  { label: 'Delivered', icon: PackageCheck }
];

const FILTERS = ['All', 'On the way', 'Delivered', 'Cancelled'];

const isCancelled = (o) => o.status.includes('Cancelled');
const isDelivered = (o) => o.status.includes('Delivered');

const getStepIndex = (status) => {
  if (status.includes('Delivered')) return 3;
  if (status.includes('Out for Delivery')) return 2;
  if (status.includes('Shipped')) return 1;
  return 0;
};

// days left until delivery, from the order's own date + delivery days
const getEta = (order) => {
  if (isCancelled(order)) return null;
  if (isDelivered(order)) return { label: 'Delivered', days: 0 };
  const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  let target;
  if (/^\d{4}-\d{2}-\d{2}$/.test(order.estimatedDelivery || '')) {
    target = new Date(order.estimatedDelivery + 'T00:00:00');
  } else {
    target = new Date((order.orderDate || '') + 'T00:00:00');
    if (isNaN(target)) return { label: order.estimatedDelivery || '—', days: null };
    target.setDate(target.getDate() + (order.deliveryDays || 3));
  }
  const days = Math.round((target - startOfDay(new Date())) / 86400000);
  const dateText = target.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  if (days <= 0) return { label: 'Arriving today', date: dateText, days };
  if (days === 1) return { label: 'Arrives in 1 day', date: dateText, days };
  return { label: `Arrives in ${days} days`, date: dateText, days };
};

// "Assigned: Vikram Rao (Express Logistics • +91 91234 56780)" -> parts
const parseCourier = (raw = '') => {
  const m = raw.match(/^(?:Assigned:\s*)?(.*?)\s*\((.*)\)\s*$/);
  if (!m) return { name: raw || 'To be assigned', company: '', phone: '' };
  const [company, phone] = m[2].split('•').map((x) => x && x.trim());
  return { name: m[1], company: company || '', phone: phone || '' };
};


const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const fmtDate = (d, year = false) =>
  d ? d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', ...(year ? { year: 'numeric' } : {}) }) : '—';
const inr = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

// Dates for each stage, worked out from the order date + delivery window
const getSchedule = (order) => {
  const start = new Date((order.orderDate || '') + 'T00:00:00');
  if (isNaN(start)) return null;
  let total = order.deliveryDays || 3;
  if (/^\d{4}-\d{2}-\d{2}$/.test(order.estimatedDelivery || '')) {
    total = Math.max(1, Math.round((new Date(order.estimatedDelivery + 'T00:00:00') - start) / 86400000));
  }
  total = Math.max(1, total);
  const shipped = addDays(start, total >= 2 ? 1 : 0);
  const out = addDays(start, Math.max(total - 1, total >= 2 ? 1 : 0));
  return {
    placed: start,
    packed: start,
    shipped,
    out,
    delivered: addDays(start, total),
    total,
    returnBy: addDays(addDays(start, total), 7)
  };
};

const isCOD = (o) => (o.paymentMethod || '').toLowerCase().startsWith('cash');

const downloadInvoice = (order) => {
  const rows = order.items
    .map((i) => `<tr><td>${i.name}${i.size ? ` (Size ${i.size})` : ''}</td><td>${i.qty}</td><td>${inr(i.price)}</td><td>${inr(i.price * i.qty)}</td></tr>`)
    .join('');
  const sub = order.subtotal ?? order.items.reduce((a, i) => a + i.price * i.qty, 0);
  const disc = order.discount ?? Math.max(0, sub - order.total);
  const html = `<!doctype html><meta charset="utf-8"><title>Invoice ${order.id}</title>
<style>body{font-family:Arial,sans-serif;max-width:720px;margin:32px auto;color:#222}h1{color:#ad1457;font-family:Georgia,serif}
table{width:100%;border-collapse:collapse;margin:18px 0}td,th{padding:10px;border-bottom:1px solid #eee;text-align:left}.r{text-align:right}</style>
<h1>Fashion Store</h1><p><b>Invoice for order ${order.id}</b><br>Date: ${order.orderDate || ''}<br>Billed to: ${order.customerName || ''}<br>${order.address || ''}</p>
<table><tr><th>Item</th><th>Qty</th><th>Price</th><th>Total</th></tr>${rows}</table>
<p class="r">Item total: ${inr(sub)}<br>${disc > 0 ? `Discount: -${inr(disc)}<br>` : ''}Delivery: FREE<br><b>Amount: ${inr(order.total)}</b><br>Payment: ${order.paymentMethod || ''}</p>`;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
  a.download = `Invoice-${order.id}.html`;
  a.click();
  URL.revokeObjectURL(a.href);
};

export default function OrderTrackerModal({ isOpen, onClose, orders, onCancelOrder, products = [], onOpenProduct }) {
  const [cancelingId, setCancelingId] = useState(null);
  const [reason, setReason] = useState(CANCEL_REASONS[0]);
  const [filter, setFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('new');
  const [expanded, setExpanded] = useState({});
  const [guideId, setGuideId] = useState(null);
  const [copied, setCopied] = useState('');

  const counts = useMemo(
    () => ({
      All: orders.length,
      'On the way': orders.filter((o) => !isCancelled(o) && !isDelivered(o)).length,
      Delivered: orders.filter(isDelivered).length,
      Cancelled: orders.filter(isCancelled).length
    }),
    [orders]
  );
  const spent = useMemo(() => orders.filter((o) => !isCancelled(o)).reduce((a, o) => a + o.total, 0), [orders]);

  if (!isOpen) return null;

  const q = query.trim().toLowerCase();
  const shown = orders
    .filter((o) => {
      if (filter === 'On the way' && (isCancelled(o) || isDelivered(o))) return false;
      if (filter === 'Delivered' && !isDelivered(o)) return false;
      if (filter === 'Cancelled' && !isCancelled(o)) return false;
      if (!q) return true;
      return (
        o.id.toLowerCase().includes(q) ||
        (o.trackingId || '').toLowerCase().includes(q) ||
        o.items.some((i) => i.name.toLowerCase().includes(q))
      );
    })
    .sort((a, b) => (sort === 'high' ? b.total - a.total : sort === 'low' ? a.total - b.total : 0));

  const copy = (text, key) => {
    try { navigator.clipboard.writeText(text); } catch (e) { /* ignore */ }
    setCopied(key);
    setTimeout(() => setCopied(''), 1600);
  };

  const findProduct = (it) => products.find((p) => (it.productId ? p.id === it.productId : p.name === it.name));

  return (
    <div className="modal-backdrop ot-backdrop" onClick={onClose}>
      <div className="ot-modal animate-pop" onClick={(e) => e.stopPropagation()}>
        <div className="ot-head">
          <button type="button" className="ot-close" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
          <h2>My Orders</h2>
          <p>Track every parcel, see exactly when it ships and arrives, and cancel or get an invoice in one tap.</p>

          <div className="ot-stats">
            <div><strong>{counts.All}</strong><span>Placed</span></div>
            <div className="hot"><strong>{counts['On the way']}</strong><span>On the way</span></div>
            <div><strong>{counts.Delivered}</strong><span>Delivered</span></div>
            <div><strong>{counts.Cancelled}</strong><span>Cancelled</span></div>
            <div className="wide"><strong>{inr(spent)}</strong><span>Total spent</span></div>
          </div>
        </div>

        {orders.length > 0 && (
          <div className="ot-toolbar">
            <label className="ot-search">
              <Search size={16} />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search order ID, tracking ID or product" />
            </label>
            <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort orders">
              <option value="new">Newest first</option>
              <option value="high">Amount: high to low</option>
              <option value="low">Amount: low to high</option>
            </select>
          </div>
        )}
        {orders.length > 0 && (
          <div className="ot-tabs" role="tablist">
            {FILTERS.map((f) => (
              <button key={f} type="button" role="tab" aria-selected={filter === f} className={filter === f ? 'active' : ''} onClick={() => setFilter(f)}>
                {f}<em>{counts[f]}</em>
              </button>
            ))}
          </div>
        )}

        <div className="ot-list">
          {shown.length === 0 ? (
            <div className="ot-empty">
              <span><Package size={34} /></span>
              <h4>{orders.length === 0 ? 'No orders placed yet' : q ? 'No orders match your search' : `Nothing under “${filter}”`}</h4>
              <p>{orders.length === 0 ? 'Once you buy something, you can follow it here.' : 'Try another tab or search.'}</p>
              {orders.length === 0 && (
                <button type="button" className="btn-primary-gradient" onClick={onClose}><ShoppingBag size={16} /> Start shopping</button>
              )}
            </div>
          ) : (
            shown.map((order) => {
              const activeStep = getStepIndex(order.status);
              const cancelled = isCancelled(order);
              const delivered = isDelivered(order);
              const canCancel = !cancelled && activeStep < 2;
              const eta = getEta(order);
              const courier = parseCourier(order.courier);
              const sched = getSchedule(order);
              const tone = cancelled ? 'cancelled' : delivered ? 'delivered' : 'active';
              const open = !!expanded[order.id];
              const subtotal = order.subtotal ?? order.items.reduce((a, i) => a + i.price * i.qty, 0);
              const discount = order.discount ?? Math.max(0, subtotal - order.total);
              const stageDates = sched ? [sched.packed, sched.shipped, sched.out, sched.delivered] : [];
              const units = order.items.reduce((a, i) => a + i.qty, 0);
              const cod = isCOD(order);
              const refundNote = cod
                ? 'You chose Cash on Delivery, so nothing was charged and there is nothing to refund.'
                : `${inr(order.total)} goes back to your ${order.paymentMethod || 'original payment method'} within 3–5 working days.`;

              return (
                <article key={order.id} className={`ot-card ${tone}`}>
                  <div className="ot-card-top">
                    <div className="ot-thumbs">
                      {order.items.slice(0, 3).map((it, k) => {
                        const img = it.image || (findProduct(it) && findProduct(it).image);
                        return img ? <img key={k} src={img} alt="" style={{ '--k': k }} /> : <span key={k} className="ph" style={{ '--k': k }}><ShoppingBag size={16} /></span>;
                      })}
                    </div>
                    <div className="ot-card-title">
                      <div className="ot-ids">
                        <span className="order-id-tag">{order.id}</span>
                        {sched && <small><CalendarDays size={12} /> Ordered {fmtDate(sched.placed, true)}</small>}
                      </div>
                      <h4>{order.items.map((i) => `${i.name} (×${i.qty})`).join(', ')}</h4>
                      <small className="ot-sub">{units} {units === 1 ? 'item' : 'items'} • {order.paymentMethod}</small>
                    </div>
                    <div className="ot-card-amt">
                      <strong>{inr(order.total)}</strong>
                      <span className={`ot-pill ${tone}`}>{cancelled ? 'Cancelled' : delivered ? 'Delivered' : order.status.replace('Order ', '')}</span>
                    </div>
                  </div>

                  {cancelled ? (
                    <div className="cancelled-banner">
                      <XCircle size={18} />
                      <div>
                        <strong>Order cancelled</strong>
                        <span>
                          {order.cancelReason ? `Reason: ${order.cancelReason}` : ''}
                          {order.cancelledAt ? ` • ${order.cancelledAt}` : ''}
                        </span>
                        <span>{refundNote}</span>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="ot-track" style={{ '--pct': `${(activeStep / (STEPS.length - 1)) * 100}%` }}>
                        <div className="ot-rail"><span /></div>
                        {STEPS.map((s, i) => {
                          const Icon = s.icon;
                          const done = i <= activeStep;
                          return (
                            <div key={s.label} className={`ot-node ${i < activeStep ? 'done' : ''} ${i === activeStep ? 'now' : ''}`}>
                              <b>{done ? (i === activeStep && !delivered ? <Icon size={16} /> : <CheckCircle2 size={17} />) : <Icon size={15} />}</b>
                              <span>{s.label}</span>
                              {sched && <em>{done ? fmtDate(stageDates[i]) : `Exp. ${fmtDate(stageDates[i])}`}</em>}
                            </div>
                          );
                        })}
                      </div>

                      <div className={`ot-eta ${delivered ? 'ok' : ''}`}>
                        {delivered ? <PackageCheck size={18} /> : <Truck size={18} />}
                        <div>
                          {delivered ? (
                            <>
                              <strong>Delivered on {sched ? fmtDate(sched.delivered, true) : ''}</strong>
                              <span>Took {sched ? sched.total : '—'} days from order • {inr(order.total)} paid</span>
                            </>
                          ) : (
                            <>
                              <strong>{eta.label}</strong>
                              <span>{eta.date ? `Expected by ${eta.date}` : ''}{sched ? ` • Shipped ${activeStep >= 1 ? 'on' : 'by'} ${fmtDate(sched.shipped)}` : ''}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </>
                  )}

                  <div className="ot-actions">
                    <button type="button" className="ot-btn" onClick={() => setExpanded({ ...expanded, [order.id]: !open })} aria-expanded={open}>
                      <ChevronDown size={16} className={open ? 'flip' : ''} /> {open ? 'Hide full details' : 'View full details'}
                    </button>
                    <button type="button" className="ot-btn" onClick={() => downloadInvoice(order)}><Download size={15} /> Invoice</button>
                    {order.trackingId && (
                      <button type="button" className="ot-btn" onClick={() => copy(order.trackingId, order.id)}>
                        {copied === order.id ? <Check size={15} /> : <Copy size={15} />} {copied === order.id ? 'Copied' : 'Copy tracking ID'}
                      </button>
                    )}
                    {!cancelled && !delivered && courier.phone && (
                      <a className="ot-btn" href={`tel:${courier.phone.replace(/[^\d+]/g, '')}`}><Phone size={15} /> Call courier</a>
                    )}
                    {canCancel && cancelingId !== order.id && (
                      <button type="button" className="ot-btn danger" onClick={() => { setCancelingId(order.id); setReason(CANCEL_REASONS[0]); }}>
                        <XCircle size={15} /> Cancel order
                      </button>
                    )}
                  </div>

                  {/* ---------- cancel flow ---------- */}
                  {canCancel && cancelingId === order.id && (
                    <div className="ot-cancel">
                      <h5><XCircle size={17} /> Cancel {order.id}?</h5>
                      <ol>
                        <li><b>Pick a reason</b> so we can improve.</li>
                        <li><b>Confirm</b>. The whole order is cancelled and the items go back to stock.</li>
                        <li><b>Refund</b>: {refundNote}</li>
                      </ol>
                      <div className="cancel-confirm-row">
                        <select value={reason} onChange={(e) => setReason(e.target.value)}>
                          {CANCEL_REASONS.map((r) => (<option key={r} value={r}>{r}</option>))}
                        </select>
                        <button type="button" className="cancel-yes-btn" onClick={() => { onCancelOrder(order.id, reason); setCancelingId(null); }}>
                          Yes, cancel order
                        </button>
                        <button type="button" className="cancel-keep-btn" onClick={() => setCancelingId(null)}>Keep order</button>
                      </div>
                    </div>
                  )}

                  {!cancelled && !delivered && !canCancel && (
                    <p className="ot-note"><Info size={14} /> This order is already out for delivery, so it can&rsquo;t be cancelled now. You can refuse it at the door, or return it within 7 days after delivery.</p>
                  )}
                  {canCancel && cancelingId !== order.id && (
                    <p className="ot-note">
                      <Info size={14} /> Free cancellation until the order is out for delivery.{' '}
                      <button type="button" className="ot-linkbtn" onClick={() => setGuideId(guideId === order.id ? null : order.id)}>
                        {guideId === order.id ? 'Hide' : 'How does cancelling work?'}
                      </button>
                    </p>
                  )}
                  {guideId === order.id && canCancel && (
                    <div className="ot-guide">
                      <div><b>1</b><span>Tap <strong>Cancel order</strong> on the order you want to stop.</span></div>
                      <div><b>2</b><span>Choose a reason and confirm. It takes effect straight away.</span></div>
                      <div><b>3</b><span>{refundNote}</span></div>
                    </div>
                  )}

                  {/* ---------- full details ---------- */}
                  {open && (
                    <div className="ot-details">
                      <section>
                        <h5><Package size={16} /> Products in this order</h5>
                        <div className="ot-prods">
                          {order.items.map((it, idx) => {
                            const full = findProduct(it);
                            const img = it.image || (full && full.image);
                            return (
                              <div key={idx} className="ot-prod">
                                {img ? <img src={img} alt={it.name} /> : <span className="ph"><ShoppingBag size={22} /></span>}
                                <div className="ot-prod-info">
                                  <strong>{it.name}</strong>
                                  <div className="ot-chips">
                                    {(it.brand || (full && full.brand)) && <span>{it.brand || full.brand}</span>}
                                    {(it.category || (full && full.category)) && <span>{it.category || full.category}</span>}
                                    {it.colour && <span>Colour: {it.colour}</span>}
                                    {it.size && <span>Size: {it.size}</span>}
                                    <span>Qty: {it.qty}</span>
                                  </div>
                                  <div className="ot-prod-price">
                                    <span>{inr(it.price)} each</span>
                                    <strong>{inr(it.price * it.qty)}</strong>
                                  </div>
                                  {full && onOpenProduct && (
                                    <div className="ot-prod-btns">
                                      <button type="button" className="ot-btn small" onClick={() => { onClose(); onOpenProduct(full); }}>
                                        {delivered ? <><Repeat size={13} /> Buy again</> : 'View product'}
                                      </button>
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </section>

                      <div className="ot-two">
                        <section>
                          <h5><Receipt size={16} /> Price &amp; payment</h5>
                          <div className="ot-bill">
                            <div><span>Item total</span><span>{inr(subtotal)}</span></div>
                            {discount > 0 && <div><span>Discount{order.couponCode ? ` (${order.couponCode})` : ''}</span><span className="text-green">- {inr(discount)}</span></div>}
                            <div><span>Delivery</span><span className="text-green">FREE</span></div>
                            <div className="total"><span>{cod ? 'Pay on delivery' : 'Total paid'}</span><strong>{inr(order.total)}</strong></div>
                          </div>
                          <p className="ot-meta"><Wallet size={14} /> {order.paymentMethod}{cod && !delivered && !cancelled ? ' • collect at the door' : ''}</p>
                          {discount > 0 && <p className="ot-save">You saved {inr(discount)} on this order.</p>}
                        </section>

                        <section>
                          <h5><Truck size={16} /> Delivery details</h5>
                          <div className="ot-kv"><span>Courier</span><strong>{courier.name}{courier.company ? `, ${courier.company}` : ''}</strong></div>
                          {courier.phone && <div className="ot-kv"><span>Courier phone</span><strong>{courier.phone}</strong></div>}
                          {order.trackingId && <div className="ot-kv"><span>Tracking ID</span><strong>{order.trackingId}</strong></div>}
                          {sched && (
                            <>
                              <div className="ot-kv"><span>Packed</span><strong>{fmtDate(sched.packed, true)}</strong></div>
                              <div className="ot-kv"><span>{activeStep >= 1 ? 'Shipped on' : 'Ships by'}</span><strong>{fmtDate(sched.shipped, true)}</strong></div>
                              {!cancelled && <div className="ot-kv"><span>{delivered ? 'Delivered on' : 'Expected delivery'}</span><strong>{fmtDate(sched.delivered, true)}</strong></div>}
                            </>
                          )}
                          <div className="ot-kv"><span>Deliver to</span><strong>{order.customerName ? `${order.customerName}, ` : ''}{order.address}</strong></div>
                        </section>
                      </div>

                      {delivered && sched && (
                        <p className="ot-note ok"><ShieldCheck size={14} /> Easy returns: you can return this order until <strong>{fmtDate(sched.returnBy, true)}</strong> (7 days after delivery).</p>
                      )}
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

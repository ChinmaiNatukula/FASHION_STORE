import React, { useState, useRef, useEffect } from 'react';
import { Bot, X, Send, Sparkles } from 'lucide-react';
import { CATEGORIES } from '../data/mockData';

const CATEGORY_KEYWORDS = {
  Sarees: ['saree', 'sarees', 'sari', 'saris'],
  Kurtis: ['kurti', 'kurtis', 'kurta', 'anarkali'],
  Lehengas: ['lehenga', 'lehengas', 'lehnga', 'bridal'],
  'Half Sarees': ['half saree', 'half sarees', 'langa', 'voni', 'pattu'],
  Jeans: ['jeans', 'denim'],
  Tops: ['top', 'tops', 'crop'],
  Nightwear: ['nightwear', 'night wear', 'nightgown', 'night suit', 'pyjama', 'pajama', 'sleepwear'],
  Shorts: ['shorts']
};

const QUICK_REPLIES = [
  'Show out of stock items',
  'Best rated sarees',
  'Kurtis under 1500',
  'Track my orders',
  'How to cancel an order?',
  'Available coupons'
];

const fmt = (n) => `₹${n.toLocaleString('en-IN')}`;

export default function StyleAssistant({ user, products, orders, cartCount, onOpenProduct, onOpenOrders, onOpenCart }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState([
    {
      from: 'bot',
      text: `Hi ${user.name.split(' ')[0]}! I'm Stella, your Fashion Store assistant. I can find outfits, check stock, track or cancel orders, and explain coupons, payments and delivery.`
    }
  ]);
  const endRef = useRef(null);

  useEffect(() => {
    if (endRef.current) endRef.current.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing, open]);

  const detectCategory = (q) => {
    // longest keyword first so "half saree" wins over "saree"
    const pairs = Object.entries(CATEGORY_KEYWORDS).flatMap(([cat, kws]) => kws.map((k) => [cat, k]));
    pairs.sort((a, b) => b[1].length - a[1].length);
    const hit = pairs.find(([, k]) => new RegExp(`\\b${k}\\b`).test(q));
    return hit ? hit[0] : null;
  };

  const respond = (raw) => {
    const q = raw.toLowerCase();
    const inStock = (p) => p.stock > 0;

    // order id lookup
    const idMatch = raw.match(/ORD-\d+/i);
    if (idMatch) {
      const o = orders.find((x) => x.id.toLowerCase() === idMatch[0].toLowerCase());
      if (!o) return { text: `I couldn't find ${idMatch[0].toUpperCase()} in your orders. Open My Orders to see everything you've placed.`, action: 'orders' };
      const cancelled = o.status.includes('Cancelled');
      const canCancel = !cancelled && !o.status.includes('Out for Delivery') && !o.status.includes('Delivered');
      return {
        text: `${o.id}: ${o.status}. Total ${fmt(o.total)}, paid via ${o.paymentMethod}. ${cancelled ? '' : `Expected delivery: ${o.estimatedDelivery}. `}${canCancel ? 'You can still cancel it from My Orders.' : ''}`,
        action: 'orders'
      };
    }

    if (/^(hi|hello|hey|hii|namaste)\b/.test(q)) {
      return { text: 'Hello! What are you looking for today: a saree, kurti, lehenga, jeans, or something for the night?' };
    }

    if (/(thank|thanks|thx)/.test(q)) return { text: 'Happy to help! Ask me anything else about styles, orders or offers.' };

    // order tracking / cancelling
    if (/cancel/.test(q)) {
      return {
        text: 'To cancel: open My Orders, tap Cancel Order on the order, pick a reason and confirm. Cancellation works until the order is out for delivery, and the item goes back into stock.',
        action: 'orders'
      };
    }
    if (/(track|my order|orders|order status|where is my|delivery status)/.test(q)) {
      if (orders.length === 0) return { text: "You haven't placed any orders yet. Pick something you love and tap Buy Now!" };
      const lines = orders.slice(0, 4).map((o) => `• ${o.id}: ${o.status} (${fmt(o.total)})`).join('\n');
      return { text: `Here are your latest orders:\n${lines}`, action: 'orders' };
    }

    if (/(coupon|promo|discount code|offer|voucher)/.test(q)) {
      return { text: 'Two coupons work at checkout:\n• FASHION20: 20% off your order\n• FIRST500: flat ₹500 off' };
    }
    if (/(payment|pay |upi|cod|cash on delivery|card|net banking)/.test(q)) {
      return { text: 'You can pay by UPI (PhonePe / GPay), credit or debit card, net banking / Paytm, or Cash on Delivery.' };
    }
    if (/(delivery|shipping|how long|deliver)/.test(q) && !/status/.test(q)) {
      return { text: 'Delivery is free. Most styles arrive in 2–3 days; bridal and heavy ethnic wear can take 4–5 days. Each product card shows its delivery time.' };
    }
    if (/(premium|token|plan|membership|vip)/.test(q)) {
      return { text: 'Premium plans: Daily Style Pass (₹49), Fashionista Monthly (₹299) and Royale VIP Annual (₹1,999). Each adds Style Tokens and perks. Open Premium in the top bar to subscribe.' };
    }
    if (/(cart|bag)/.test(q)) {
      return { text: cartCount ? `You have ${cartCount} item(s) in your bag.` : 'Your bag is empty right now.', action: 'cart' };
    }

    // stock related
    if (/(out of stock|sold out|unavailable|not available)/.test(q)) {
      let list = products.filter((p) => !inStock(p));
      const cat = detectCategory(q);
      if (cat) list = list.filter((p) => p.category === cat);
      return list.length
        ? { text: `These ${cat ? cat + ' ' : ''}styles are currently out of stock (${list.length}):`, products: list.slice(0, 6) }
        : { text: 'Good news: nothing in that range is out of stock!' };
    }
    if (/(low stock|almost gone|last few|limited)/.test(q)) {
      const list = products.filter((p) => p.stock > 0 && p.stock <= 5);
      return list.length ? { text: 'Hurry, these are almost gone:', products: list } : { text: 'Nothing is running low right now.' };
    }

    // product search
    const cat = detectCategory(q);
    const priceMatch = q.match(/(?:under|below|less than|within|upto|up to|<)\s*₹?\s*(\d[\d,]*)/);
    const maxPrice = priceMatch ? Number(priceMatch[1].replace(/,/g, '')) : null;
    const wantsBest = /(best|top rated|highest rated|popular|trending|bestseller|best seller)/.test(q);
    const wantsCheap = /(cheap|cheapest|budget|affordable|lowest price)/.test(q);
    const wantsShow = /(show|find|suggest|recommend|looking for|want|need|buy|give|any|have|get)/.test(q);

    // free-text match against names / brands / materials
    const words = q.replace(/[^a-z0-9 ]/g, ' ').split(' ').filter((w) => w.length > 3 && !['show', 'find', 'want', 'need', 'looking', 'under', 'below', 'with', 'some', 'have', 'give', 'suggest'].includes(w));
    const textHits = products.filter((p) => words.some((w) => `${p.name} ${p.brand} ${p.material}`.toLowerCase().includes(w)));

    if (cat || maxPrice || wantsBest || wantsCheap || (wantsShow && textHits.length)) {
      let list = cat ? products.filter((p) => p.category === cat) : textHits.length ? textHits : products;
      if (maxPrice) list = list.filter((p) => p.price <= maxPrice);
      const available = list.filter(inStock);
      const pool = available.length ? available : list;
      if (wantsCheap) pool.sort((a, b) => a.price - b.price);
      else if (wantsBest) pool.sort((a, b) => b.rating - a.rating);
      else pool.sort((a, b) => b.soldMonthly - a.soldMonthly);
      if (pool.length === 0) {
        return { text: `I couldn't find ${cat || 'anything'}${maxPrice ? ` under ${fmt(maxPrice)}` : ''}. Try a higher budget or another category.` };
      }
      const soldOut = list.length - available.length;
      return {
        text: `Here ${pool.length === 1 ? 'is' : 'are'} ${Math.min(pool.length, 4)} pick${pool.length === 1 ? '' : 's'}${cat ? ` in ${cat}` : ''}${maxPrice ? ` under ${fmt(maxPrice)}` : ''}${wantsBest ? ', top rated first' : wantsCheap ? ', cheapest first' : ', most loved first'}.${soldOut ? ` (${soldOut} more ${soldOut === 1 ? 'is' : 'are'} out of stock.)` : ''}`,
        products: pool.slice(0, 4)
      };
    }

    if (/(return|refund|exchange)/.test(q)) {
      return { text: 'Returns and exchanges are handled by our support team after delivery. Premium members get free returns. For an order you no longer want before it ships, use Cancel Order in My Orders.' };
    }
    if (/(categor|what do you sell|collection)/.test(q)) {
      return { text: `We have ${CATEGORIES.filter((c) => c !== 'All').join(', ')}. Ask me for any of them!` };
    }

    return {
      text: "I'm not sure I got that. Try things like “kurtis under 1000”, “best lehengas”, “show out of stock”, “track my orders” or “coupons”."
    };
  };

  const send = (text) => {
    const clean = text.trim();
    if (!clean || typing) return;
    setMessages((m) => [...m, { from: 'user', text: clean }]);
    setInput('');
    setTyping(true);
    setTimeout(() => {
      const reply = respond(clean);
      setMessages((m) => [...m, { from: 'bot', ...reply }]);
      setTyping(false);
    }, 500);
  };

  return (
    <>
      {!open && (
        <button type="button" className="fsa-launcher" onClick={() => setOpen(true)} title="Ask Stella, your AI stylist">
          <Bot size={22} />
          <span>Ask Stella</span>
        </button>
      )}

      {open && (
        <div className="fsa-panel animate-pop">
          <div className="fsa-header">
            <div className="fsa-title">
              <span className="fsa-avatar"><Sparkles size={16} /></span>
              <div>
                <strong>Stella · AI Style Assistant</strong>
                <small>Products, stock, orders & offers</small>
              </div>
            </div>
            <button type="button" className="fsa-icon-btn" onClick={() => setOpen(false)} title="Close">
              <X size={18} />
            </button>
          </div>

          <div className="fsa-body">
            {messages.map((m, i) => (
              <div key={i} className={`fsa-msg ${m.from}`}>
                <div className="fsa-bubble">
                  {m.text.split('\n').map((line, j) => (
                    <div key={j}>{line}</div>
                  ))}
                </div>
                {m.products && (
                  <div className="fsa-products">
                    {m.products.map((p) => (
                      <button
                        type="button"
                        key={p.id}
                        className="fsa-product"
                        onClick={() => {
                          onOpenProduct(p);
                          setOpen(false);
                        }}
                      >
                        <img src={p.image} alt={p.name} />
                        <div>
                          <strong>{p.name}</strong>
                          <span>{fmt(p.price)} • {p.category}</span>
                          <em className={p.stock > 0 ? 'in' : 'out'}>
                            {p.stock > 0 ? `In stock (${p.stock})` : 'Out of stock'}
                          </em>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
                {m.action === 'orders' && (
                  <button type="button" className="fsa-action" onClick={() => { onOpenOrders(); setOpen(false); }}>
                    Open My Orders
                  </button>
                )}
                {m.action === 'cart' && (
                  <button type="button" className="fsa-action" onClick={() => { onOpenCart(); setOpen(false); }}>
                    Open My Bag
                  </button>
                )}
              </div>
            ))}
            {typing && (
              <div className="fsa-msg bot">
                <div className="fsa-bubble fsa-typing"><i /><i /><i /></div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          <div className="fsa-chips">
            {QUICK_REPLIES.map((c) => (
              <button type="button" key={c} onClick={() => send(c)}>{c}</button>
            ))}
          </div>

          <form
            className="fsa-input-row"
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
          >
            <input
              type="text"
              placeholder="Ask about outfits, stock, orders…"
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit" className="fsa-send" disabled={!input.trim() || typing}>
              <Send size={16} />
            </button>
          </form>
        </div>
      )}
    </>
  );
}

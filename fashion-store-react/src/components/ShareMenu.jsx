import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Share2, X, Copy, Check, MessageCircle, Send, Facebook, Twitter, Mail, MessageSquare, Link2, MoreHorizontal } from 'lucide-react';

export const buildProductLink = (product) => {
  const base = `${window.location.origin}${window.location.pathname}`;
  return `${base}?product=${encodeURIComponent(product.id)}`;
};

const buildText = (product) =>
  `Check out "${product.name}" by ${product.brand} on Fashion Store — ₹${Number(product.price).toLocaleString('en-IN')}`;

const copyText = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }
};

export default function ShareMenu({ product, className = 'fav-float-btn share-float-btn', size = 17, label = false }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState('');

  const link = buildProductLink(product);
  const text = buildText(product);
  const enc = encodeURIComponent;

  const openUrl = (url) => window.open(url, '_blank', 'noopener,noreferrer');

  const flash = (key) => {
    setCopied(key);
    setTimeout(() => setCopied(''), 2000);
  };

  const options = [
    { key: 'wa', label: 'WhatsApp', icon: MessageCircle, color: '#25d366', run: () => openUrl(`https://wa.me/?text=${enc(`${text}\n${link}`)}`) },
    { key: 'tg', label: 'Telegram', icon: Send, color: '#229ed9', run: () => openUrl(`https://t.me/share/url?url=${enc(link)}&text=${enc(text)}`) },
    { key: 'fb', label: 'Facebook', icon: Facebook, color: '#1877f2', run: () => openUrl(`https://www.facebook.com/sharer/sharer.php?u=${enc(link)}`) },
    { key: 'x', label: 'X / Twitter', icon: Twitter, color: '#111', run: () => openUrl(`https://twitter.com/intent/tweet?text=${enc(text)}&url=${enc(link)}`) },
    { key: 'mail', label: 'Email', icon: Mail, color: '#ea4335', run: () => { window.location.href = `mailto:?subject=${enc(product.name)}&body=${enc(`${text}\n\n${link}`)}`; } },
    { key: 'sms', label: 'SMS', icon: MessageSquare, color: '#0d9488', run: () => { window.location.href = `sms:?&body=${enc(`${text} ${link}`)}`; } }
  ];

  if (typeof navigator !== 'undefined' && navigator.share) {
    options.push({
      key: 'more',
      label: 'More apps',
      icon: MoreHorizontal,
      color: '#6c5b63',
      run: () => navigator.share({ title: product.name, text, url: link }).catch(() => {})
    });
  }

  const stop = (e) => e.stopPropagation();

  return (
    <>
      <button
        type="button"
        className={className}
        onClick={(e) => {
          e.stopPropagation();
          setOpen(true);
        }}
        title="Share this product"
        aria-label="Share this product"
      >
        <Share2 size={size} />
        {label && <span>Share</span>}
      </button>

      {open &&
        createPortal(
          <div
            className="share-backdrop"
            onClick={(e) => {
              e.stopPropagation();
              setOpen(false);
            }}
          >
            <div className="share-sheet animate-pop" onClick={stop}>
              <button type="button" className="share-close" onClick={() => setOpen(false)} aria-label="Close">
                <X size={18} />
              </button>
              <h3>
                <Share2 size={18} /> Share this product
              </h3>
              <div className="share-product-row">
                <img src={product.image} alt={product.name} />
                <div>
                  <strong>{product.name}</strong>
                  <small>
                    {product.brand} • ₹{Number(product.price).toLocaleString('en-IN')}
                  </small>
                </div>
              </div>

              <div className="share-grid">
                {options.map((o) => {
                  const Icon = o.icon;
                  return (
                    <button key={o.key} type="button" className="share-opt" onClick={o.run}>
                      <span className="share-ico" style={{ background: o.color }}>
                        <Icon size={20} />
                      </span>
                      {o.label}
                    </button>
                  );
                })}
                <button
                  type="button"
                  className="share-opt"
                  onClick={async () => (await copyText(link)) && flash('link')}
                >
                  <span className="share-ico" style={{ background: '#d81b60' }}>
                    {copied === 'link' ? <Check size={20} /> : <Link2 size={20} />}
                  </span>
                  {copied === 'link' ? 'Link copied!' : 'Copy link'}
                </button>
                <button
                  type="button"
                  className="share-opt"
                  onClick={async () => (await copyText(`${text}\n${link}`)) && flash('text')}
                >
                  <span className="share-ico" style={{ background: '#8e24aa' }}>
                    {copied === 'text' ? <Check size={20} /> : <Copy size={20} />}
                  </span>
                  {copied === 'text' ? 'Copied!' : 'Copy details'}
                </button>
              </div>

              <div className="share-link-box">
                <input readOnly value={link} onFocus={(e) => e.target.select()} />
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}

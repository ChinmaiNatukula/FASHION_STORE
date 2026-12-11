import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import CustomCursor from './components/CustomCursor.jsx';
import './styles.css';

// click ripple on animated buttons
document.addEventListener('click', (e) => {
  const btn = e.target.closest?.('.btn-buy-now, .btn-outline-cart, .co-pay-btn, .co-ghost, .btn-primary-gradient, .mo-btn');
  if (!btn || btn.disabled) return;
  const r = btn.getBoundingClientRect();
  const size = Math.max(r.width, r.height);
  const dot = document.createElement('span');
  dot.className = 'btn-ripple';
  dot.style.width = dot.style.height = `${size}px`;
  dot.style.left = `${e.clientX - r.left - size / 2}px`;
  dot.style.top = `${e.clientY - r.top - size / 2}px`;
  btn.appendChild(dot);
  setTimeout(() => dot.remove(), 650);
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
    <CustomCursor />
  </React.StrictMode>
);

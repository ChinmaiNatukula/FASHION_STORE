import React from 'react';
import { X, Crown, Check, Sparkles } from 'lucide-react';
import { PREMIUM_PLANS } from '../data/mockData';

export default function PremiumModal({ isOpen, onClose, tokens, activePlan, onSubscribe }) {
  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card premium-modal animate-pop" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close-btn" onClick={onClose}>
          <X size={20} />
        </button>

        <div className="premium-header">
          <span className="premium-pill">
            <Crown size={15} /> FASHION STORE VIP MEMBERSHIP
          </span>
          <h2>Unlock Exclusive Styling, Free Deliveries & Tokens</h2>
          <p>
            Current Wallet Balance: <strong>{tokens} Style Tokens</strong> • Active Plan:{' '}
            <strong>{activePlan}</strong>
          </p>
        </div>

        <div className="plans-grid">
          {PREMIUM_PLANS.map((plan) => (
            <div key={plan.id} className={`plan-card ${plan.featured ? 'featured' : ''}`}>
              <span className="plan-badge">{plan.badge}</span>
              <h3>{plan.name}</h3>
              <div className="plan-price">
                <strong>{plan.price}</strong>
                <span>{plan.period}</span>
              </div>
              <div className="plan-tokens">
                <Sparkles size={15} /> +{plan.tokens} Bonus Style Tokens
              </div>
              <p className="plan-perks">
                <Check size={15} /> {plan.freeOptions}
              </p>
              <button
                type="button"
                className="btn-primary-gradient full-width"
                onClick={() => onSubscribe(plan)}
              >
                Activate {plan.name}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

import React from 'react';
import { Zap, TrendingDown, Tag } from 'lucide-react';

const PriceDisplay = ({ basePrice, currentPrice, variantModifier = 0, isWsPulse = false }) => {
  const finalCurrentPrice = Math.max(0.01, currentPrice + variantModifier);
  const finalBasePrice = Math.max(0.01, basePrice + variantModifier);
  
  const hasDiscount = finalBasePrice > finalCurrentPrice;
  const discountPct = hasDiscount ? Math.round(((finalBasePrice - finalCurrentPrice) / finalBasePrice) * 100) : 0;
  const savings = hasDiscount ? (finalBasePrice - finalCurrentPrice).toFixed(2) : '0.00';

  return (
    <div className="price-display-component">
      <div className="price-main-row">
        <span className="price-currency">$</span>
        <span className="price-amount">{finalCurrentPrice.toFixed(2)}</span>
        
        {hasDiscount && (
          <span className="price-original-strikethrough">
            ${finalBasePrice.toFixed(2)}
          </span>
        )}

        {hasDiscount && discountPct > 0 && (
          <span className="discount-pill-badge">
            -{discountPct}% OFF
          </span>
        )}

        {isWsPulse && (
          <span className="ws-live-pulse-badge" title="Live AI Dynamic Pricing Active">
            <Zap size={13} fill="#10b981" /> Live AI Price
          </span>
        )}
      </div>

      {hasDiscount && (
        <div className="price-savings-notice">
          <TrendingDown size={14} className="savings-icon" />
          <span>You save: <strong>${savings}</strong> ({discountPct}% discount)</span>
        </div>
      )}
    </div>
  );
};

export default PriceDisplay;

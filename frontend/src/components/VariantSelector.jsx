import React from 'react';
import { Check, Cpu, HardDrive, Palette, Sliders } from 'lucide-react';

const VariantSelector = ({ variants = [], selectedVariant, onSelectVariant }) => {
  if (!variants || variants.length === 0) return null;

  return (
    <div className="variant-selector-container">
      <div className="variant-selector-header">
        <Sliders size={16} className="variant-icon" />
        <span className="variant-label">Select Specification Variant:</span>
      </div>

      <div className="variant-pills-grid">
        {variants.map((v) => {
          const isSelected = selectedVariant && selectedVariant.id === v.id;
          const isOutOfStock = v.stock === 0;

          return (
            <button
              key={v.id}
              type="button"
              disabled={isOutOfStock}
              className={`variant-pill-card ${isSelected ? 'active' : ''} ${isOutOfStock ? 'out-of-stock' : ''}`}
              onClick={() => onSelectVariant(v)}
            >
              <div className="pill-top-row">
                <span className="variant-name">{v.name}</span>
                {isSelected && <Check size={14} className="check-icon" />}
              </div>

              <div className="pill-bottom-row">
                <span className="variant-sku">SKU: {v.sku}</span>
                {v.price_modifier !== 0 && (
                  <span className="variant-price-mod">
                    {v.price_modifier > 0 ? `+$${v.price_modifier}` : `-$${Math.abs(v.price_modifier)}`}
                  </span>
                )}
              </div>

              {isOutOfStock && <span className="pill-stock-label">Out of Stock</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default VariantSelector;

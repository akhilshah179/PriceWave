import React from 'react';
import { Star, ShieldCheck, Truck, RefreshCw, Award, Info } from 'lucide-react';

const ProductInfo = ({ product, specifications = {} }) => {
  if (!product) return null;

  const specEntries = Object.entries(specifications || {});

  return (
    <div className="product-info-component">
      {/* Category Breadcrumbs */}
      <nav className="product-breadcrumbs">
        <span>{product.category}</span>
        {product.subcategory && (
          <>
            <span className="crumb-sep">›</span>
            <span>{product.subcategory}</span>
          </>
        )}
        {product.product_type && (
          <>
            <span className="crumb-sep">›</span>
            <span className="crumb-active">{product.product_type}</span>
          </>
        )}
      </nav>

      <h1 className="product-title-heading">{product.name}</h1>

      <div className="product-brand-rating-bar">
        <span className="brand-tag">Brand: <strong>{product.brand || 'FluxCart Choice'}</strong></span>
        <span className="divider-dot">•</span>
        <div className="rating-stars-badge">
          <Star size={16} fill="#f59e0b" color="#f59e0b" />
          <span className="score">{product.rating || 4.5}</span>
          <span className="reviews-count">({product.review_count || 12} customer reviews)</span>
        </div>
      </div>

      <div className="product-description-box">
        <p>{product.description}</p>
      </div>

      {/* Feature Badges */}
      <div className="trust-highlights-grid">
        <div className="trust-item">
          <Truck size={20} className="trust-icon" />
          <div>
            <strong>Free Delivery</strong>
            <span>Express 2-Day Shipping</span>
          </div>
        </div>
        <div className="trust-item">
          <ShieldCheck size={20} className="trust-icon" />
          <div>
            <strong>1-Year Warranty</strong>
            <span>Authorized Seller</span>
          </div>
        </div>
        <div className="trust-item">
          <RefreshCw size={20} className="trust-icon" />
          <div>
            <strong>30-Day Returns</strong>
            <span>Hassle-Free Guarantee</span>
          </div>
        </div>
      </div>

      {/* Specifications Table */}
      {specEntries.length > 0 && (
        <div className="specifications-section">
          <h3>Technical Specifications</h3>
          <div className="specs-table">
            {specEntries.map(([key, val], idx) => (
              <div key={idx} className="spec-row">
                <span className="spec-name">{key}</span>
                <span className="spec-val">{val}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductInfo;

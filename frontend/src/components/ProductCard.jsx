import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Star, Heart, ShoppingCart, Zap, CheckCircle, AlertTriangle, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { wishlistService, productService } from '../services/api';
import { formatPrice } from '../utils/format';
import toast from 'react-hot-toast';

const DEFAULT_IMG = "https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=400&h=300&fit=crop";

const ProductCard = ({ product, wsUpdatedPrice, onWishlistToggle }) => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!product) return null;

  const displayPrice = wsUpdatedPrice !== undefined ? wsUpdatedPrice : product.current_price;
  const basePrice = product.base_price || displayPrice;
  const hasDiscount = basePrice > displayPrice;
  const discountPercent = hasDiscount ? Math.round(((basePrice - displayPrice) / basePrice) * 100) : 0;
  const isPriceSurged = displayPrice > basePrice;

  const handleCardClick = async () => {
    try {
      await productService.recordClick(product.id);
    } catch {}
    navigate(`/product/${product.id}`);
  };

  const checkAuthOrRedirect = (actionMsg) => {
    const token = localStorage.getItem('token');
    if (!token) {
      toast(actionMsg || 'Please sign in to continue', { icon: '🔒' });
      navigate(`/login?redirect=/product/${product.id}`);
      return false;
    }
    return true;
  };

  const handleAddToCart = async (e) => {
    e.stopPropagation();
    if (!checkAuthOrRedirect('Please sign in to add items to your cart')) return;
    
    setLoading(true);
    try {
      await addToCart(product.id, 1);
      toast.success(`Added ${product.name} to Cart!`);
    } catch (err) {
      toast.error(err.message || 'Failed to add to cart');
    } finally {
      setLoading(false);
    }
  };

  const handleBuyNow = async (e) => {
    e.stopPropagation();
    if (!checkAuthOrRedirect('Please sign in to purchase')) return;
    navigate(`/product/${product.id}`);
  };

  const handleWishlist = async (e) => {
    e.stopPropagation();
    if (!checkAuthOrRedirect('Please sign in to save items to your wishlist')) return;

    const userId = localStorage.getItem('userId') || '1';
    try {
      if (isWishlisted) {
        await wishlistService.removeFromWishlist(userId, product.id);
        setIsWishlisted(false);
        toast.success('Removed from Wishlist');
      } else {
        await wishlistService.addToWishlist(userId, product.id);
        setIsWishlisted(true);
        toast.success('Added to Wishlist');
      }
      if (onWishlistToggle) onWishlistToggle(product.id, !isWishlisted);
    } catch (err) {
      toast.error(err.message || 'Wishlist update failed');
    }
  };

  return (
    <div className="product-card" onClick={handleCardClick}>
      {/* Top Badges */}
      <div className="card-top-badges">
        <div className="badge-group-left">
          {hasDiscount && <span className="discount-badge">-{discountPercent}% OFF</span>}
          {isPriceSurged && <span className="surge-badge"><Zap size={11} /> SURGE</span>}
        </div>
        <button
          type="button"
          className={`wishlist-btn ${isWishlisted ? 'active' : ''}`}
          onClick={handleWishlist}
          title={isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
        >
          <Heart size={16} fill={isWishlisted ? "#ef4444" : "none"} color={isWishlisted ? "#ef4444" : "#64748b"} />
        </button>
      </div>

      {/* Image Wrapper */}
      <div className="card-image-wrapper">
        <img
          src={product.image_url || DEFAULT_IMG}
          alt={product.name}
          loading="lazy"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = DEFAULT_IMG;
          }}
        />
      </div>

      {/* Card Body */}
      <div className="card-body">
        <div className="card-meta">
          <span className="card-brand">{product.brand || product.category || 'FluxCart'}</span>
          {product.subcategory && <span className="card-subcategory">• {product.subcategory}</span>}
        </div>

        <h3 className="card-title" title={product.name}>{product.name}</h3>

        {/* Rating Stars */}
        <div className="card-rating">
          <div className="stars">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                size={14}
                fill={i < Math.floor(product.rating || 4.5) ? "#fbbf24" : "none"}
                color="#fbbf24"
              />
            ))}
          </div>
          <span className="rating-value">{product.rating || 4.5}</span>
          <span className="rating-count">({product.review_count || 12})</span>
        </div>

        {/* Pricing */}
        <div className="card-price-row">
          <span className="current-price">{formatPrice(displayPrice)}</span>
          {hasDiscount && <span className="original-price">{formatPrice(basePrice)}</span>}
          {wsUpdatedPrice !== undefined && (
            <span className="live-price-pulse" title="Live FluxCart Dynamic Pricing Active">
              <Zap size={11} color="#10b981" /> Live
            </span>
          )}
        </div>

        {/* Stock Indicator */}
        <div className="card-stock">
          {product.stock > 10 ? (
            <span className="in-stock"><CheckCircle size={12} /> In Stock ({product.stock})</span>
          ) : product.stock > 0 ? (
            <span className="low-stock"><AlertTriangle size={12} /> Only {product.stock} left</span>
          ) : (
            <span className="out-of-stock">Out of Stock</span>
          )}
        </div>

        {/* Action Buttons */}
        <div className="card-actions">
          <button
            type="button"
            className="btn-add-cart"
            onClick={handleAddToCart}
            disabled={loading || product.stock === 0}
          >
            <ShoppingCart size={14} /> Add to Cart
          </button>
          <button
            type="button"
            className="btn-buy-now"
            onClick={handleBuyNow}
            disabled={product.stock === 0}
          >
            <ShoppingBag size={14} /> Buy Now
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;

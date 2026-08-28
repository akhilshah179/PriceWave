import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Flame, Clock, ShoppingCart, Zap, Star, ShieldCheck, Loader2 } from 'lucide-react';
import { dealsService, cartService } from '../../services/api';
import { useCart } from '../../context/CartContext';
import { formatPrice } from '../../utils/format';
import toast from 'react-hot-toast';

const DealsPage = () => {
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState({ hours: 14, minutes: 22, seconds: 45 });
  const navigate = useNavigate();
  const { addToCart } = useCart();

  useEffect(() => {
    const fetchDeals = async () => {
      try {
        const data = await dealsService.getDeals();
        setDeals(data || []);
      } catch (err) {
        toast.error('Failed to load deals');
      } finally {
        setLoading(false);
      }
    };
    fetchDeals();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: 59, seconds: 59 };
        if (prev.hours > 0) return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return { hours: 24, minutes: 0, seconds: 0 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (num) => String(num).padStart(2, '0');

  if (loading) {
    return (
      <div className="loading-spinner-wrapper">
        <Loader2 className="animate-spin" size={40} color="#ef4444" />
      </div>
    );
  }

  return (
    <div className="deals-page-container">
      {/* Deals Header Banner */}
      <div className="deals-hero-banner">
        <div className="deals-hero-text">
          <span className="hero-tag"><Flame size={16} color="#ef4444" /> TODAY'S FEATURED DEALS</span>
          <h1>FluxCart Limited-Time Marketplace Deals</h1>
          <p>Unbeatable AI-calculated discounts on laptops, electronics, appliances & fashion.</p>
        </div>

        <div className="deals-hero-timer">
          <div className="timer-label"><Clock size={18} /> DEALS EXPIRE IN</div>
          <div className="timer-box">
            <span className="time-val">{formatTime(timeLeft.hours)}</span>:
            <span className="time-val">{formatTime(timeLeft.minutes)}</span>:
            <span className="time-val">{formatTime(timeLeft.seconds)}</span>
          </div>
        </div>
      </div>

      {/* Deals Grid */}
      <div className="deals-page-grid">
        {deals.map((deal) => {
          const product = deal.product;
          if (!product) return null;

          const basePrice = product.base_price;
          const currentPrice = deal.deal_price || product.current_price;
          const savings = Math.max(0, basePrice - currentPrice);
          const discPct = deal.discount_percentage || Math.round((savings / basePrice) * 100);

          return (
            <div
              key={deal.id}
              className="deal-item-card"
              onClick={() => navigate(`/product/${product.id}`)}
            >
              <div className="deal-img-wrapper">
                <span className="deal-badge-pill">-{discPct}% OFF</span>
                <img src={product.image_url} alt={product.name} />
              </div>

              <div className="deal-item-content">
                <span className="deal-brand-label">{product.brand || product.category}</span>
                <h3 className="deal-item-title">{product.name}</h3>

                <div className="deal-price-block">
                  <span className="price-current">{formatPrice(currentPrice)}</span>
                  <span className="price-base">{formatPrice(basePrice)}</span>
                  <span className="price-savings">You Save {formatPrice(savings)}</span>
                </div>

                <div className="deal-item-meta">
                  <div className="stars-row">
                    <Star size={14} fill="#fbbf24" color="#fbbf24" />
                    <span>{product.rating || 4.8} ({product.review_count || 14})</span>
                  </div>
                  <span className={`stock-status ${product.stock < 10 ? 'urgent' : 'good'}`}>
                    {product.stock < 10 ? `Only ${product.stock} Left` : 'In Stock'}
                  </span>
                </div>

                <div className="deal-item-actions">
                  <button
                    className="btn-add-cart"
                    onClick={async (e) => {
                      e.stopPropagation();
                      try {
                        await addToCart(product.id, 1);
                        toast.success(`Added ${product.name} to Cart!`);
                      } catch {
                        toast.error('Add to cart failed');
                      }
                    }}
                  >
                    <ShoppingCart size={15} /> Add to Cart
                  </button>
                  <button
                    className="btn-buy-now"
                    onClick={async (e) => {
                      e.stopPropagation();
                      await addToCart(product.id, 1);
                      navigate('/cart');
                    }}
                  >
                    Buy Now
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default DealsPage;

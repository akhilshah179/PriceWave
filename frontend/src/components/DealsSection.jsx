import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Flame, Clock, ShoppingCart, Zap, Star } from 'lucide-react';
import { dealsService } from '../services/api';
import { useCart } from '../context/CartContext';
import toast from 'react-hot-toast';

const DealsSection = () => {
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState({ hours: 11, minutes: 42, seconds: 18 });
  const navigate = useNavigate();
  const { addToCart } = useCart();

  useEffect(() => {
    const fetchDeals = async () => {
      try {
        const data = await dealsService.getDeals();
        setDeals(data.slice(0, 4));
      } catch (e) {
        console.error("Failed to load deals:", e);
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
        return { hours: 12, minutes: 0, seconds: 0 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (num) => String(num).padStart(2, '0');

  if (loading) {
    return <div className="section-skeleton">Loading Today's Deals...</div>;
  }

  if (!deals || deals.length === 0) return null;

  return (
    <section className="deals-home-section">
      <div className="deals-section-header">
        <div className="deals-title-box">
          <Flame size={24} color="#ef4444" className="deals-icon" />
          <h2>Today's Deals</h2>
          <span className="deals-badge">FLUXCART ALGORITHMIC DEALS</span>
        </div>

        <div className="deals-timer-box">
          <Clock size={16} />
          <span>Ends in:</span>
          <div className="timer-digits">
            <span className="digit">{formatTime(timeLeft.hours)}h</span>:
            <span className="digit">{formatTime(timeLeft.minutes)}m</span>:
            <span className="digit">{formatTime(timeLeft.seconds)}s</span>
          </div>
        </div>

        <Link to="/deals" className="view-all-deals-link">See all deals →</Link>
      </div>

      <div className="deals-grid">
        {deals.map((deal) => {
          const product = deal.product;
          if (!product) return null;

          const baseP = product.base_price;
          const dealP = deal.deal_price || product.current_price;
          const savings = Math.max(0, baseP - dealP);
          const discPct = deal.discount_percentage || Math.round((savings / baseP) * 100);

          return (
            <div
              key={deal.id}
              className="deal-card"
              onClick={() => navigate(`/product/${product.id}`)}
            >
              <div className="deal-img-box">
                <span className="deal-tag">-{discPct}% OFF</span>
                <img src={product.image_url} alt={product.name} />
              </div>

              <div className="deal-info">
                <h4 className="deal-title">{product.name}</h4>

                <div className="deal-pricing-row">
                  <span className="deal-price">${dealP.toFixed(2)}</span>
                  <span className="deal-original">${baseP.toFixed(2)}</span>
                </div>

                <div className="deal-savings-badge">
                  Save ${savings.toFixed(2)} Today
                </div>

                <div className="deal-rating">
                  <Star size={13} fill="#fbbf24" color="#fbbf24" />
                  <span>{product.rating || 4.8}</span>
                  <span className="stock-hint">
                    {product.stock < 10 ? `Only ${product.stock} left!` : 'In Stock'}
                  </span>
                </div>

                <div className="deal-actions">
                  <button
                    className="btn-add-cart"
                    onClick={async (e) => {
                      e.stopPropagation();
                      try {
                        await addToCart(product.id, 1);
                        toast.success(`Added ${product.name} to Cart!`);
                      } catch {
                        toast.error('Cart add failed');
                      }
                    }}
                  >
                    <ShoppingCart size={14} /> Add to Cart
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
    </section>
  );
};

export default DealsSection;

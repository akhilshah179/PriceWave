import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { RotateCcw, ShoppingBag, ShoppingCart, ArrowRight } from 'lucide-react';
import { userService } from '../services/api';
import { useCart } from '../context/CartContext';
import ProductCard from './ProductCard';
import toast from 'react-hot-toast';

const BuyAgain = ({ wsPrices = {} }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { addToCart } = useCart();

  useEffect(() => {
    const fetchBuyAgain = async () => {
      try {
        const data = await userService.getBuyAgain();
        setProducts(data || []);
      } catch (err) {
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };
    fetchBuyAgain();
  }, []);

  if (loading) return null;

  return (
    <section className="buy-again-section">
      <div className="section-header">
        <div className="section-title-box">
          <RotateCcw size={22} color="#4f46e5" />
          <h2>Buy Again</h2>
          <span className="section-sub">Reorder items from your past orders</span>
        </div>

        {products.length > 0 && (
          <button className="see-more-btn" onClick={() => navigate('/buy-again')}>
            View all order items <ArrowRight size={16} />
          </button>
        )}
      </div>

      {products.length > 0 ? (
        <div className="buy-again-grid">
          {products.slice(0, 4).map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              wsUpdatedPrice={wsPrices[product.id]}
            />
          ))}
        </div>
      ) : (
        <div className="buy-again-empty">
          <div className="empty-icon-circle">
            <ShoppingBag size={32} color="#64748b" />
          </div>
          <h3>No Previous Purchases Yet</h3>
          <p>Once you place orders on FluxCart, your frequently purchased items will appear here for 1-click reordering.</p>
          <button className="empty-cta-btn" onClick={() => navigate('/')}>
            Explore Trending Products
          </button>
        </div>
      )}
    </section>
  );
};

export default BuyAgain;

import React, { useState, useEffect } from 'react';
import { Clock, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { userService } from '../services/api';
import ProductCard from './ProductCard';

const RecentlyViewed = ({ wsPrices = {} }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchRecentlyViewed = async () => {
      try {
        const data = await userService.getRecentlyViewed();
        setProducts(data || []);
      } catch (e) {
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };
    fetchRecentlyViewed();
  }, []);

  if (loading || !products || products.length === 0) return null;

  return (
    <section className="recently-viewed-section">
      <div className="section-header">
        <div className="section-title-box">
          <Clock size={22} color="#0284c7" />
          <h2>Recently Viewed</h2>
          <span className="section-sub">Inspired by your browsing history</span>
        </div>
        <button className="see-more-btn" onClick={() => navigate('/recently-viewed')}>
          View all <ChevronRight size={16} />
        </button>
      </div>

      <div className="recently-viewed-grid">
        {products.slice(0, 4).map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            wsUpdatedPrice={wsPrices[product.id]}
          />
        ))}
      </div>
    </section>
  );
};

export default RecentlyViewed;

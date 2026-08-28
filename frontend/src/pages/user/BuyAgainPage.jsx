import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { RotateCcw, ShoppingBag, Loader2 } from 'lucide-react';
import { userService } from '../../services/api';
import ProductCard from '../../components/ProductCard';

const BuyAgainPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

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

  if (loading) {
    return (
      <div className="loading-spinner-wrapper">
        <Loader2 className="animate-spin" size={40} color="#4f46e5" />
      </div>
    );
  }

  return (
    <div className="buy-again-page-container">
      <div className="page-header-banner">
        <div className="header-title-box">
          <RotateCcw size={28} color="#4f46e5" />
          <div>
            <h1>Buy Again & Frequently Ordered Items</h1>
            <p>1-Click reordering for products you have previously purchased on FluxCart.</p>
          </div>
        </div>
      </div>

      {products.length > 0 ? (
        <div className="catalog-products-grid">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="empty-catalog-box full-page">
          <div className="empty-icon-circle">
            <ShoppingBag size={48} color="#64748b" />
          </div>
          <h2>No Past Purchased Items Yet</h2>
          <p>Once you make purchases on FluxCart, your ordered products will automatically be saved here for quick 1-click reorders.</p>
          <button className="btn-primary" onClick={() => navigate('/')}>
            Browse Marketplace Catalog
          </button>
        </div>
      )}
    </div>
  );
};

export default BuyAgainPage;

import React, { useState, useEffect } from 'react';
import { Award, Loader2 } from 'lucide-react';
import { productService } from '../../services/api';
import ProductCard from '../../components/ProductCard';

const BestSellersPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    productService.getProducts({ sort: 'popularity', limit: 20 })
      .then(setProducts)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="loading-spinner-wrapper">
        <Loader2 className="animate-spin" size={40} color="#b45309" />
      </div>
    );
  }

  return (
    <div className="curated-page-container">
      <div className="curated-header-banner bestseller">
        <div className="banner-text">
          <span className="banner-badge"><Award size={16} /> TOP MARKETPLACE PICKS</span>
          <h1>FluxCart Best Sellers</h1>
          <p>Our most popular products based on total customer orders and dynamic demand score.</p>
        </div>
      </div>

      <div className="catalog-products-grid">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
};

export default BestSellersPage;

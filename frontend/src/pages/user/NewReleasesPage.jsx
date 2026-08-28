import React, { useState, useEffect } from 'react';
import { Sparkles, Loader2 } from 'lucide-react';
import { productService } from '../../services/api';
import ProductCard from '../../components/ProductCard';

const NewReleasesPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    productService.getProducts({ limit: 20 })
      .then((data) => setProducts((data || []).reverse()))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="loading-spinner-wrapper">
        <Loader2 className="animate-spin" size={40} color="#4f46e5" />
      </div>
    );
  }

  return (
    <div className="curated-page-container">
      <div className="curated-header-banner new-releases">
        <div className="banner-text">
          <span className="banner-badge"><Sparkles size={16} /> NEW ARRIVALS</span>
          <h1>FluxCart New Releases</h1>
          <p>The newest gadgets, laptops, smartphones, and fashion items added to FluxCart.</p>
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

export default NewReleasesPage;

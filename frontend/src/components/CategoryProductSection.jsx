import React from 'react';
import { useNavigate } from 'react-router-dom';
import ProductCard from './ProductCard';
import { ChevronRight } from 'lucide-react';

const CategoryProductSection = ({ title, subcategory, category, products = [], wsPrices = {} }) => {
  const navigate = useNavigate();

  if (!products || products.length === 0) return null;

  const handleSeeMore = () => {
    if (subcategory) {
      navigate(`/?category=${encodeURIComponent(category)}&subcategory=${encodeURIComponent(subcategory)}`);
    } else {
      navigate(`/?category=${encodeURIComponent(category)}`);
    }
  };

  return (
    <section className="category-product-section">
      <div className="cat-section-header">
        <div className="cat-section-title-wrapper">
          <h2>{title}</h2>
          <span className="cat-section-sub">Top picks & dynamic prices</span>
        </div>
        <button className="see-more-btn" onClick={handleSeeMore}>
          See all in {title} <ChevronRight size={16} />
        </button>
      </div>

      <div className="category-products-grid">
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

export default CategoryProductSection;

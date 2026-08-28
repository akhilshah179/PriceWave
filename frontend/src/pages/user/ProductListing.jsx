import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { productService, userService, cartService } from '../../services/api';
import { useWebSocket } from '../../context/WebSocketContext';
import HeroCarousel from '../../components/HeroCarousel';
import PromoBanners from '../../components/PromoBanners';
import DealsSection from '../../components/DealsSection';
import CategoryProductSection from '../../components/CategoryProductSection';
import BuyAgain from '../../components/BuyAgain';
import RecentlyViewed from '../../components/RecentlyViewed';
import ProductCard from '../../components/ProductCard';
import { SlidersHorizontal, X, PackageSearch, Loader2, Filter, Layers } from 'lucide-react';
import toast from 'react-hot-toast';

const ProductListing = () => {
  const { lastMessage } = useWebSocket();
  const [searchParams, setSearchParams] = useSearchParams();

  // URL state params
  const categoryParam = searchParams.get('category') || '';
  const subcategoryParam = searchParams.get('subcategory') || '';
  const searchParam = searchParams.get('q') || '';
  const sortParam = searchParams.get('sort') || '';

  // Local state
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter states
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState(sortParam);
  const [showFilters, setShowFilters] = useState(false);

  // Live WebSocket price map
  const [wsPrices, setWsPrices] = useState({});

  const hasActiveFilters = categoryParam || subcategoryParam || searchParam || minPrice || maxPrice || sort;

  // Listen to WebSocket price updates
  useEffect(() => {
    if (!lastMessage) return;
    if (lastMessage.type === 'price_update' && lastMessage.updates) {
      const updatedMap = { ...wsPrices };
      lastMessage.updates.forEach((u) => {
        updatedMap[u.product_id] = u.new_price;
      });
      setWsPrices(updatedMap);
    }
  }, [lastMessage]);

  // Load categories and recommendations
  useEffect(() => {
    productService.getCategories().then(setCategories).catch(() => {});
    userService.getRecommendations().then(setRecommendations).catch(() => {});
  }, []);

  // Fetch products whenever filters change
  useEffect(() => {
    const fetchCatalog = async () => {
      setLoading(true);
      try {
        const data = await productService.getProducts({
          category: categoryParam || undefined,
          subcategory: subcategoryParam || undefined,
          search: searchParam || undefined,
          min_price: minPrice || undefined,
          max_price: maxPrice || undefined,
          sort: sort || undefined,
        });
        setProducts(data || []);
      } catch (err) {
        toast.error('Failed to load products');
      } finally {
        setLoading(false);
      }
    };
    fetchCatalog();
  }, [categoryParam, subcategoryParam, searchParam, minPrice, maxPrice, sort]);

  const clearFilters = () => {
    setSearchParams({});
    setMinPrice('');
    setMaxPrice('');
    setSort('');
  };

  // Group products dynamically by category & subcategory for homepage rows
  const laptops = products.filter(
    (p) => p.subcategory?.toLowerCase() === 'laptops' || p.category?.toLowerCase() === 'laptops'
  );
  const mobiles = products.filter(
    (p) => p.subcategory?.toLowerCase() === 'mobiles' || p.category?.toLowerCase() === 'mobiles'
  );
  const headphones = products.filter(
    (p) => p.subcategory?.toLowerCase() === 'headphones' || p.category?.toLowerCase() === 'headphones'
  );
  const homeAppliances = products.filter(
    (p) => p.category?.toLowerCase() === 'home & garden' || p.category?.toLowerCase() === 'home-garden'
  );
  const fashion = products.filter(
    (p) => p.category?.toLowerCase() === 'clothing' || p.category?.toLowerCase() === 'fashion'
  );

  return (
    <div className="homepage-container">
      {/* Dynamic Amazon Homepage (Rendered when no active search/filters) */}
      {!hasActiveFilters ? (
        <>
          <HeroCarousel />

          <div className="home-content-wrapper">
            <PromoBanners />

            {/* Today's Deals */}
            <DealsSection />

            {/* Dynamic Category Sections (Laptops, Mobiles, Headphones) */}
            <CategoryProductSection
              title="Laptops & Computers"
              category="Electronics"
              subcategory="Laptops"
              products={laptops.length > 0 ? laptops : products.filter(p => p.category === 'Electronics').slice(0, 4)}
              wsPrices={wsPrices}
            />

            <CategoryProductSection
              title="Smartphones & Mobiles"
              category="Electronics"
              subcategory="Mobiles"
              products={mobiles.length > 0 ? mobiles : products.filter(p => p.category === 'Electronics').slice(4, 8)}
              wsPrices={wsPrices}
            />

            <CategoryProductSection
              title="Audio & Headphones"
              category="Electronics"
              subcategory="Headphones"
              products={headphones.length > 0 ? headphones : products.filter(p => p.category === 'Electronics').slice(8, 12)}
              wsPrices={wsPrices}
            />

            {/* Buy Again (Personalized past purchases) */}
            <BuyAgain wsPrices={wsPrices} />

            {/* Home & Garden / Kitchen */}
            <CategoryProductSection
              title="Home & Kitchen Appliances"
              category="Home & Garden"
              products={homeAppliances.length > 0 ? homeAppliances : products.slice(0, 4)}
              wsPrices={wsPrices}
            />

            {/* Fashion & Lifestyle */}
            <CategoryProductSection
              title="Fashion & Apparel"
              category="Clothing"
              products={fashion.length > 0 ? fashion : products.slice(4, 8)}
              wsPrices={wsPrices}
            />

            {/* Recently Viewed */}
            <RecentlyViewed wsPrices={wsPrices} />

            {/* Recommendations */}
            {recommendations.length > 0 && (
              <section className="recommendations-section">
                <div className="section-header">
                  <h2>Recommended for You</h2>
                  <span className="section-sub">Based on your activity</span>
                </div>
                <div className="recommendations-grid">
                  {recommendations.slice(0, 4).map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      wsUpdatedPrice={wsPrices[product.id]}
                    />
                  ))}
                </div>
              </section>
            )}
          </div>
        </>
      ) : (
        /* Filtered Search / Category Catalog View */
        <div className="catalog-filtered-container">
          <div className="catalog-header-bar">
            <div>
              <h1 className="catalog-title">
                {searchParam ? `Results for "${searchParam}"` : categoryParam || 'All Marketplace Products'}
              </h1>
              {subcategoryParam && <span className="catalog-subtitle">Subcategory: {subcategoryParam}</span>}
              <span className="catalog-count">{products.length} products available</span>
            </div>

            <div className="catalog-header-actions">
              <button
                className={`filter-toggle-btn ${showFilters ? 'active' : ''}`}
                onClick={() => setShowFilters(!showFilters)}
              >
                <SlidersHorizontal size={16} /> Filters & Sorting
              </button>
            </div>
          </div>

          {/* Filter Panel */}
          {showFilters && (
            <div className="filter-panel-card">
              <div className="filter-grid">
                <div className="filter-field">
                  <label>Category</label>
                  <select
                    value={categoryParam}
                    onChange={(e) => {
                      if (e.target.value) setSearchParams({ category: e.target.value });
                      else setSearchParams({});
                    }}
                    className="input"
                  >
                    <option value="">All Categories</option>
                    {categories.map((c) => (
                      <option key={c.id || c.name} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="filter-field">
                  <label>Min Price ($)</label>
                  <input
                    type="number"
                    placeholder="0"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    className="input"
                  />
                </div>

                <div className="filter-field">
                  <label>Max Price ($)</label>
                  <input
                    type="number"
                    placeholder="Any"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    className="input"
                  />
                </div>

                <div className="filter-field">
                  <label>Sort By</label>
                  <select
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                    className="input"
                  >
                    <option value="">Default Featured</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                    <option value="rating">Highest Customer Rating</option>
                    <option value="popularity">Most Popular / Trending</option>
                  </select>
                </div>

                <div className="filter-field-actions">
                  <button className="btn-clear-filters" onClick={clearFilters}>
                    <X size={14} /> Clear All
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Results Grid */}
          {loading ? (
            <div className="loading-spinner-wrapper">
              <Loader2 className="animate-spin" size={40} color="#4f46e5" />
            </div>
          ) : products.length > 0 ? (
            <div className="catalog-products-grid">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  wsUpdatedPrice={wsPrices[product.id]}
                />
              ))}
            </div>
          ) : (
            <div className="empty-catalog-box">
              <PackageSearch size={48} color="#94a3b8" />
              <h3>No products found</h3>
              <p>We couldn't find any products matching your search criteria.</p>
              <button className="btn-primary" onClick={clearFilters}>
                Clear Search Filters
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ProductListing;

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Store, Plus, Package, DollarSign, TrendingUp, CheckCircle, Edit, ShoppingBag, Star, AlertCircle, Loader2 } from 'lucide-react';
import { sellerService } from '../../services/api';
import toast from 'react-hot-toast';

const SellerPage = () => {
  const [profile, setProfile] = useState(null);
  const [products, setProducts] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('products');

  // Registration state
  const [storeName, setStoreName] = useState('');
  const [storeDesc, setStoreDesc] = useState('');
  const [registering, setRegistering] = useState(false);

  // New product form state
  const [showAddModal, setShowAddModal] = useState(false);
  const [newProdName, setNewProdName] = useState('');
  const [newProdDesc, setNewProdDesc] = useState('');
  const [newProdCategory, setNewProdCategory] = useState('Electronics');
  const [newProdSubcategory, setNewProdSubcategory] = useState('Laptops');
  const [newProdBrand, setNewProdBrand] = useState('');
  const [newProdPrice, setNewProdPrice] = useState('');
  const [newProdStock, setNewProdStock] = useState('50');
  const [newProdImg, setNewProdImg] = useState('');
  const [submittingProduct, setSubmittingProduct] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    fetchSellerData();
  }, []);

  const fetchSellerData = async () => {
    setLoading(true);
    try {
      const prof = await sellerService.getProfile();
      setProfile(prof);
      if (prof) {
        const [prods, stats] = await Promise.all([
          sellerService.getSellerProducts(),
          sellerService.getAnalytics()
        ]);
        setProducts(prods || []);
        setAnalytics(stats || null);
      }
    } catch {
      setProfile(null);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!storeName.trim()) {
      toast.error('Please enter a store name');
      return;
    }
    setRegistering(true);
    try {
      const prof = await sellerService.registerSeller({
        store_name: storeName.trim(),
        store_description: storeDesc.trim()
      });
      setProfile(prof);
      toast.success('Successfully registered as a FluxCart Seller!');
      fetchSellerData();
    } catch (err) {
      toast.error(err.message || 'Registration failed');
    } finally {
      setRegistering(false);
    }
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    if (!newProdName.trim() || !newProdPrice) {
      toast.error('Product name and base price are required');
      return;
    }
    setSubmittingProduct(true);
    try {
      await sellerService.createProduct({
        name: newProdName.trim(),
        description: newProdDesc.trim(),
        category: newProdCategory,
        subcategory: newProdSubcategory,
        brand: newProdBrand.trim() || storeName,
        base_price: parseFloat(newProdPrice),
        stock: parseInt(newProdStock) || 50,
        image_url: newProdImg.trim() || "https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=400&h=300&fit=crop"
      });
      toast.success('Product submitted & listed on FluxCart marketplace!');
      setShowAddModal(false);
      // Reset
      setNewProdName('');
      setNewProdDesc('');
      setNewProdPrice('');
      setNewProdImg('');
      fetchSellerData();
    } catch (err) {
      toast.error(err.message || 'Failed to list product');
    } finally {
      setSubmittingProduct(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-spinner-wrapper">
        <Loader2 className="animate-spin" size={40} color="#4f46e5" />
      </div>
    );
  }

  // If user is not yet a seller, display Onboarding View
  if (!profile) {
    return (
      <div className="seller-onboarding-container">
        <div className="onboarding-hero">
          <div className="hero-icon-circle"><Store size={36} color="#4f46e5" /></div>
          <h1>Sell on FluxCart Marketplace</h1>
          <p>Reach millions of shoppers with automated AI pricing, instant inventory management, and fast order fulfillment.</p>
        </div>

        <div className="onboarding-card glass-panel">
          <h2>Create Your FluxCart Store</h2>
          <form onSubmit={handleRegister}>
            <div className="form-group">
              <label>Store Name *</label>
              <input
                type="text"
                placeholder="e.g. Apex Tech Solutions"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                className="input"
                required
              />
            </div>

            <div className="form-group">
              <label>Store Description</label>
              <textarea
                placeholder="Describe your products, brands, or specialty..."
                value={storeDesc}
                onChange={(e) => setStoreDesc(e.target.value)}
                className="input"
                rows={3}
              />
            </div>

            <button type="submit" className="btn-primary" disabled={registering}>
              {registering ? 'Creating Store...' : 'Launch Your Seller Store'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Seller Dashboard View
  return (
    <div className="seller-dashboard-container">
      {/* Dashboard Top Header */}
      <div className="seller-header-bar">
        <div>
          <span className="seller-badge"><Store size={14} /> VERIFIED SELLER</span>
          <h1>{profile.store_name}</h1>
          <p>{profile.store_description || 'FluxCart Marketplace Partner Store'}</p>
        </div>

        <div className="seller-header-actions">
          <button className="btn-add-product" onClick={() => setShowAddModal(true)}>
            <Plus size={18} /> Add New Product
          </button>
        </div>
      </div>

      {/* Analytics Metric Cards */}
      <div className="seller-stats-grid">
        <div className="stat-card">
          <div className="stat-icon-wrapper sales"><DollarSign size={22} /></div>
          <div>
            <span className="stat-label">Total Revenue</span>
            <h3 className="stat-val">${analytics?.total_sales?.toFixed(2) || '0.00'}</h3>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper orders"><ShoppingBag size={22} /></div>
          <div>
            <span className="stat-label">Units Sold</span>
            <h3 className="stat-val">{analytics?.total_units || 0}</h3>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper products"><Package size={22} /></div>
          <div>
            <span className="stat-label">Active Listings</span>
            <h3 className="stat-val">{products.length}</h3>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper rating"><Star size={22} /></div>
          <div>
            <span className="stat-label">Seller Rating</span>
            <h3 className="stat-val">{profile.rating || 4.8} / 5.0</h3>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="seller-tabs-bar">
        <button
          className={`tab-btn ${activeTab === 'products' ? 'active' : ''}`}
          onClick={() => setActiveTab('products')}
        >
          Manage Listings ({products.length})
        </button>
        <button
          className={`tab-btn ${activeTab === 'analytics' ? 'active' : ''}`}
          onClick={() => setActiveTab('analytics')}
        >
          Sales & Analytics
        </button>
      </div>

      {/* Products Tab */}
      {activeTab === 'products' && (
        <div className="seller-products-panel">
          {products.length > 0 ? (
            <div className="seller-table-wrapper">
              <table className="seller-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Subcategory</th>
                    <th>Base Price</th>
                    <th>Current Price</th>
                    <th>Stock</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p.id}>
                      <td className="prod-cell">
                        <img src={p.image_url} alt={p.name} />
                        <div>
                          <span className="p-name">{p.name}</span>
                          <span className="p-brand">{p.brand}</span>
                        </div>
                      </td>
                      <td>{p.category}</td>
                      <td>{p.subcategory || '-'}</td>
                      <td>${p.base_price.toFixed(2)}</td>
                      <td className="price-bold">${p.current_price.toFixed(2)}</td>
                      <td>{p.stock} units</td>
                      <td>
                        <span className="status-badge approved"><CheckCircle size={12} /> Approved</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state">
              <Package size={48} color="#94a3b8" />
              <h3>No products listed yet</h3>
              <p>Add your first product to start selling on FluxCart Marketplace.</p>
              <button className="btn-primary" onClick={() => setShowAddModal(true)}>
                + List Your First Product
              </button>
            </div>
          )}
        </div>
      )}

      {/* Analytics Tab */}
      {activeTab === 'analytics' && (
        <div className="seller-analytics-panel">
          <h3>Top Performing Marketplace Products</h3>
          {analytics?.top_products && analytics.top_products.length > 0 ? (
            <div className="top-products-list">
              {analytics.top_products.map((item, idx) => (
                <div key={idx} className="top-product-row">
                  <span className="rank-num">#{idx + 1}</span>
                  <div className="top-prod-info">
                    <h4>{item.name}</h4>
                    <span>{item.units_sold} units sold</span>
                  </div>
                  <span className="top-prod-revenue">${item.revenue.toFixed(2)}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="no-data">Sales analytics will populate as customer orders come in.</p>
          )}
        </div>
      )}

      {/* Add Product Modal */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-card modal-large" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>List New Product on FluxCart</h3>
              <button onClick={() => setShowAddModal(false)} className="close-btn">✕</button>
            </div>

            <form onSubmit={handleCreateProduct} className="modal-body">
              <div className="form-row">
                <div className="form-group flex-1">
                  <label>Product Name *</label>
                  <input
                    type="text"
                    placeholder="e.g. MacBook Pro M3 Max"
                    value={newProdName}
                    onChange={(e) => setNewProdName(e.target.value)}
                    className="input"
                    required
                  />
                </div>
                <div className="form-group flex-1">
                  <label>Brand Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Apple, Sony, Samsung"
                    value={newProdBrand}
                    onChange={(e) => setNewProdBrand(e.target.value)}
                    className="input"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group flex-1">
                  <label>Category *</label>
                  <select
                    value={newProdCategory}
                    onChange={(e) => setNewProdCategory(e.target.value)}
                    className="input"
                  >
                    <option value="Electronics">Electronics</option>
                    <option value="Clothing">Clothing</option>
                    <option value="Home & Garden">Home & Garden</option>
                    <option value="Beauty">Beauty</option>
                    <option value="Sports">Sports</option>
                    <option value="Books">Books</option>
                    <option value="Toys">Toys</option>
                  </select>
                </div>

                <div className="form-group flex-1">
                  <label>Subcategory</label>
                  <input
                    type="text"
                    placeholder="e.g. Laptops, Mobiles, Headphones"
                    value={newProdSubcategory}
                    onChange={(e) => setNewProdSubcategory(e.target.value)}
                    className="input"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group flex-1">
                  <label>Base Price ($) *</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="999.00"
                    value={newProdPrice}
                    onChange={(e) => setNewProdPrice(e.target.value)}
                    className="input"
                    required
                  />
                </div>

                <div className="form-group flex-1">
                  <label>Initial Stock Inventory</label>
                  <input
                    type="number"
                    placeholder="50"
                    value={newProdStock}
                    onChange={(e) => setNewProdStock(e.target.value)}
                    className="input"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Image URL</label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={newProdImg}
                  onChange={(e) => setNewProdImg(e.target.value)}
                  className="input"
                />
              </div>

              <div className="form-group">
                <label>Product Description</label>
                <textarea
                  placeholder="Detailed specs, features, and warranty details..."
                  value={newProdDesc}
                  onChange={(e) => setNewProdDesc(e.target.value)}
                  className="input"
                  rows={3}
                />
              </div>

              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={submittingProduct}>
                  {submittingProduct ? 'Publishing...' : 'Publish to Marketplace'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SellerPage;

import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, MapPin, ShoppingCart, User, Package, LogOut, Clock, X, ChevronDown, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { productService } from '../services/api';
import toast from 'react-hot-toast';

const RECENT_SEARCHES_KEY = 'fluxcart_recent_searches';
const LOCATION_KEY = 'fluxcart_user_location';

const Header = ({ categories = [] }) => {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchVal, setSearchVal] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [recentSearches, setRecentSearches] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [userLocation, setUserLocation] = useState(() => localStorage.getItem(LOCATION_KEY) || 'New York 10001');
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [pincodeInput, setPincodeInput] = useState('');

  const dropdownRef = useRef(null);
  const debounceRef = useRef(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(RECENT_SEARCHES_KEY)) || [];
      setRecentSearches(saved);
    } catch { setRecentSearches([]); }
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (searchVal.trim().length >= 2) {
      debounceRef.current = setTimeout(async () => {
        try {
          const results = await productService.getSuggestions(searchVal.trim());
          setSuggestions(results);
          setShowDropdown(true);
        } catch { setSuggestions([]); }
      }, 250);
    } else {
      setSuggestions([]);
    }
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [searchVal]);

  const saveSearch = (term) => {
    if (!term.trim()) return;
    const clean = term.trim();
    const updated = [clean, ...recentSearches.filter(s => s !== clean)].slice(0, 5);
    setRecentSearches(updated);
    localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchVal.trim()) {
      saveSearch(searchVal.trim());
      let url = `/?q=${encodeURIComponent(searchVal.trim())}`;
      if (selectedCategory !== 'All') {
        url += `&category=${encodeURIComponent(selectedCategory)}`;
      }
      setShowDropdown(false);
      navigate(url);
    }
  };

  const handleSuggestionClick = (item) => {
    saveSearch(item.name);
    setSearchVal('');
    setShowDropdown(false);
    navigate(`/product/${item.id}`);
  };

  const handleRecentClick = (term) => {
    setSearchVal(term);
    saveSearch(term);
    setShowDropdown(false);
    navigate(`/?q=${encodeURIComponent(term)}`);
  };

  const handleRemoveRecent = (e, term) => {
    e.stopPropagation();
    const updated = recentSearches.filter(s => s !== term);
    setRecentSearches(updated);
    localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
  };

  const handleSaveLocation = (e) => {
    e.preventDefault();
    if (pincodeInput.trim()) {
      const newLoc = `Zipcode ${pincodeInput.trim()}`;
      setUserLocation(newLoc);
      localStorage.setItem(LOCATION_KEY, newLoc);
      setShowLocationModal(false);
      setPincodeInput('');
      toast.success(`Delivery location updated to ${newLoc}`);
    }
  };

  return (
    <>
      <header className="amazon-header">
        <div className="header-container">
          {/* Logo */}
          <Link to="/" className="header-logo">
            <span className="logo-flux">Flux</span>
            <span className="logo-accent">Cart</span>
            <span className="logo-badge">PRO</span>
          </Link>

          {/* Delivery Location Selector */}
          <div className="header-location" onClick={() => setShowLocationModal(true)}>
            <MapPin size={18} className="location-icon" />
            <div className="location-text">
              <span className="location-sub">Deliver to</span>
              <span className="location-main">{userLocation}</span>
            </div>
          </div>

          {/* Search Bar with Dynamic Category Dropdown */}
          <div className="header-search-wrapper" ref={dropdownRef}>
            <form onSubmit={handleSearchSubmit} className="header-search-form">
              <div className="category-select-wrapper">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="category-select"
                >
                  <option value="All">All Categories</option>
                  {categories.map((c) => (
                    <option key={c.id || c.name} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <ChevronDown size={14} className="select-arrow" />
              </div>

              <input
                type="text"
                className="search-input"
                placeholder="Search FluxCart products, brands, laptops, electronics..."
                value={searchVal}
                onChange={(e) => setSearchVal(e.target.value)}
                onFocus={() => setShowDropdown(true)}
              />

              <button type="submit" className="search-submit-btn">
                <Search size={20} />
              </button>
            </form>

            {/* Suggestions & Recent Searches Dropdown */}
            {showDropdown && (suggestions.length > 0 || recentSearches.length > 0) && (
              <div className="header-search-dropdown">
                {suggestions.length > 0 ? (
                  suggestions.map((item) => (
                    <div
                      key={item.id}
                      className="dropdown-row"
                      onClick={() => handleSuggestionClick(item)}
                    >
                      <Search size={14} className="row-icon" />
                      <span className="row-text">{item.name}</span>
                      {item.category && <span className="row-tag">{item.category}</span>}
                    </div>
                  ))
                ) : (
                  recentSearches.length > 0 && searchVal.trim().length < 2 && (
                    <>
                      <div className="dropdown-label">Recent Searches</div>
                      {recentSearches.map((term) => (
                        <div
                          key={term}
                          className="dropdown-row"
                          onClick={() => handleRecentClick(term)}
                        >
                          <Clock size={14} className="row-icon" />
                          <span className="row-text">{term}</span>
                          <button
                            className="remove-recent-btn"
                            onClick={(e) => handleRemoveRecent(e, term)}
                          >
                            <X size={14} />
                          </button>
                        </div>
                      ))}
                    </>
                  )
                )}
              </div>
            )}
          </div>

          {/* User Nav Actions */}
          <div className="header-actions">
            {user ? (
              <>
                {user.role === 'admin' && (
                  <Link to="/admin" className="header-nav-item" style={{ background: 'rgba(79, 70, 229, 0.25)', border: '1px solid rgba(124, 58, 237, 0.5)' }}>
                    <span className="nav-item-sub" style={{ color: '#a5b4fc', fontWeight: 700 }}>Control Center</span>
                    <span className="nav-item-main" style={{ color: '#ffffff' }}>
                      <Sparkles size={14} color="#818cf8" /> Admin Panel
                    </span>
                  </Link>
                )}

                {/* Account & Profile with Dropdown */}
                <div style={{ position: 'relative' }}>
                  <Link to="/profile" className="header-nav-item">
                    <span className="nav-item-sub">Hello, {user.name || user.email.split('@')[0]}</span>
                    <span className="nav-item-main">Account & Lists <ChevronDown size={12} /></span>
                  </Link>
                </div>

                <Link to="/profile?tab=orders" className="header-nav-item">
                  <span className="nav-item-sub">Returns</span>
                  <span className="nav-item-main">& Orders</span>
                </Link>

                <Link to="/cart" className="header-cart-btn">
                  <div className="cart-icon-wrapper">
                    <ShoppingCart size={24} />
                    {cartCount > 0 && <span className="header-cart-badge">{cartCount > 99 ? '99+' : cartCount}</span>}
                  </div>
                  <span className="cart-label">Cart</span>
                </Link>

                {/* Sign Out / Switch Account Button */}
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    toast.success('Signed out successfully');
                    navigate('/login');
                  }}
                  className="header-nav-item"
                  style={{
                    background: 'rgba(239, 68, 68, 0.15)',
                    border: '1px solid rgba(239, 68, 68, 0.3)',
                    cursor: 'pointer',
                    color: '#fca5a5',
                    padding: '0.4rem 0.75rem',
                    borderRadius: '8px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    justifyContent: 'center',
                  }}
                  title="Sign out of your current account"
                >
                  <span className="nav-item-sub" style={{ color: '#fca5a5', fontSize: '0.68rem', fontWeight: 600 }}>Switch Account</span>
                  <span className="nav-item-main" style={{ color: '#ffffff', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.85rem' }}>
                    <LogOut size={13} color="#ef4444" /> Sign Out
                  </span>
                </button>
              </>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <Link to="/login" className="header-nav-item">
                  <span className="nav-item-sub">Hello, sign in</span>
                  <span className="nav-item-main" style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
                    Account & Lists <ChevronDown size={12} />
                  </span>
                </Link>

                <Link to="/login?redirect=/profile?tab=orders" className="header-nav-item">
                  <span className="nav-item-sub">Returns</span>
                  <span className="nav-item-main">& Orders</span>
                </Link>

                <Link to="/cart" className="header-cart-btn">
                  <div className="cart-icon-wrapper">
                    <ShoppingCart size={24} />
                    {cartCount > 0 && <span className="header-cart-badge">{cartCount > 99 ? '99+' : cartCount}</span>}
                  </div>
                  <span className="cart-label">Cart</span>
                </Link>

                <Link
                  to="/login"
                  style={{
                    background: '#f59e0b',
                    color: '#0f172a',
                    fontWeight: 800,
                    padding: '0.45rem 0.9rem',
                    borderRadius: '8px',
                    textDecoration: 'none',
                    fontSize: '0.84rem',
                    boxShadow: '0 2px 8px rgba(245, 158, 11, 0.3)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  Sign In
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Location Modal */}
      {showLocationModal && (
        <div className="modal-overlay" onClick={() => setShowLocationModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Choose your delivery location</h3>
              <button onClick={() => setShowLocationModal(false)} className="close-btn"><X size={20} /></button>
            </div>
            <div className="modal-body">
              <p>Delivery options and shipping speeds depend on your location.</p>
              <form onSubmit={handleSaveLocation} className="pincode-form">
                <input
                  type="text"
                  placeholder="Enter Pincode / Zipcode (e.g. 10001, 400001)"
                  value={pincodeInput}
                  onChange={(e) => setPincodeInput(e.target.value)}
                  className="input"
                />
                <button type="submit" className="btn-primary">Apply Location</button>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Header;

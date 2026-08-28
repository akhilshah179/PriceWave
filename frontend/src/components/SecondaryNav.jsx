import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, Flame, Store, HelpCircle, RotateCcw, Gift, Award, Sparkles, Clock, ChevronDown } from 'lucide-react';
import CategoryDrawer from './CategoryDrawer';

const SecondaryNav = ({ categories = [] }) => {
  const navigate = useNavigate();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);

  return (
    <>
      <nav className="secondary-nav">
        <div className="secondary-nav-container">
          {/* ALL Menu Drawer Button */}
          <button
            className="sec-nav-all-btn"
            onClick={() => setIsDrawerOpen(true)}
            title="Open Category Menu"
          >
            <Menu size={20} />
            <span>All</span>
          </button>

          {/* Nav Links */}
          <div className="sec-nav-links">
            <Link to="/deals" className="sec-nav-item highlight">
              <Flame size={15} color="#ef4444" /> Today's Deals
            </Link>

            <Link to="/sell" className="sec-nav-item">
              <Store size={15} /> Sell
            </Link>

            <Link to="/help" className="sec-nav-item">
              <HelpCircle size={15} /> Customer Service
            </Link>

            <Link to="/buy-again" className="sec-nav-item">
              <RotateCcw size={15} /> Buy Again
            </Link>

            <Link to="/gift-cards" className="sec-nav-item">
              <Gift size={15} /> Gift Cards
            </Link>

            <Link to="/best-sellers" className="sec-nav-item">
              <Award size={15} /> Best Sellers
            </Link>

            <Link to="/new-releases" className="sec-nav-item">
              <Sparkles size={15} /> New Releases
            </Link>

            <Link to="/recently-viewed" className="sec-nav-item">
              <Clock size={15} /> Recently Viewed
            </Link>

            {/* Dynamic Categories Dropdown */}
            <div
              className="sec-nav-dropdown-wrapper"
              onMouseEnter={() => setShowCategoryDropdown(true)}
              onMouseLeave={() => setShowCategoryDropdown(false)}
            >
              <button className="sec-nav-item">
                Categories <ChevronDown size={14} />
              </button>

              {showCategoryDropdown && (
                <div className="sec-category-menu">
                  {categories.map((cat) => (
                    <div
                      key={cat.id || cat.name}
                      className="sec-menu-item"
                      onClick={() => {
                        setShowCategoryDropdown(false);
                        navigate(`/?category=${encodeURIComponent(cat.name)}`);
                      }}
                    >
                      <span>{cat.name}</span>
                      {cat.subcategories && cat.subcategories.length > 0 && (
                        <span className="sec-sub-count">({cat.subcategories.length})</span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Category Flyout Drawer */}
      <CategoryDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        categories={categories}
      />
    </>
  );
};

export default SecondaryNav;

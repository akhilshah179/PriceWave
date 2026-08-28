import React from 'react';
import { useNavigate } from 'react-router-dom';
import { X, ChevronRight, Layers, Tag, Laptop, Shirt, Home, Sparkles, Dumbbell, BookOpen, Gamepad2, Store, HelpCircle, Heart } from 'lucide-react';

const CATEGORY_ICONS = {
  "Electronics": Laptop,
  "Clothing": Shirt,
  "Home & Garden": Home,
  "Beauty": Sparkles,
  "Sports": Dumbbell,
  "Books": BookOpen,
  "Toys": Gamepad2
};

const CategoryDrawer = ({ isOpen, onClose, categories = [] }) => {
  const navigate = useNavigate();

  if (!isOpen) return null;

  const handleCategorySelect = (catName, subCat = null) => {
    onClose();
    if (subCat) {
      navigate(`/?category=${encodeURIComponent(catName)}&subcategory=${encodeURIComponent(subCat)}`);
    } else {
      navigate(`/?category=${encodeURIComponent(catName)}`);
    }
  };

  return (
    <div className="drawer-overlay" onClick={onClose}>
      <div className="drawer-content" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div className="drawer-user-info">
            <span className="drawer-avatar">⚡</span>
            <div>
              <span className="drawer-welcome">Hello, Welcome to</span>
              <h3 className="drawer-brand">FluxCart Marketplace</h3>
            </div>
          </div>
          <button className="drawer-close-btn" onClick={onClose}>
            <X size={22} />
          </button>
        </div>

        <div className="drawer-body">
          <div className="drawer-section-title">
            <Layers size={16} /> SHOP BY CATEGORY
          </div>

          <div className="drawer-categories-list">
            {categories.map((cat) => {
              const IconComp = CATEGORY_ICONS[cat.name] || Tag;
              return (
                <div key={cat.id || cat.name} className="drawer-category-group">
                  <div
                    className="drawer-category-main"
                    onClick={() => handleCategorySelect(cat.name)}
                  >
                    <IconComp size={18} className="cat-icon" />
                    <span className="cat-name">{cat.name}</span>
                    <ChevronRight size={16} className="cat-arrow" />
                  </div>

                  {cat.subcategories && cat.subcategories.length > 0 && (
                    <div className="drawer-subcategories">
                      {cat.subcategories.map((sub) => (
                        <div
                          key={sub}
                          className="drawer-subcategory-item"
                          onClick={() => handleCategorySelect(cat.name, sub)}
                        >
                          {sub}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="drawer-divider"></div>

          <div className="drawer-section-title">
            <Store size={16} /> QUICK NAVIGATION
          </div>
          <div className="drawer-nav-links">
            <div className="drawer-nav-item" onClick={() => { onClose(); navigate('/deals'); }}>
              🔥 Today's Deals
            </div>
            <div className="drawer-nav-item" onClick={() => { onClose(); navigate('/sell'); }}>
              🛍️ Sell on FluxCart
            </div>
            <div className="drawer-nav-item" onClick={() => { onClose(); navigate('/buy-again'); }}>
              🔄 Buy Again
            </div>
            <div className="drawer-nav-item" onClick={() => { onClose(); navigate('/recently-viewed'); }}>
              👁️ Recently Viewed
            </div>
            <div className="drawer-nav-item" onClick={() => { onClose(); navigate('/help'); }}>
              ❓ Customer Service & Help
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CategoryDrawer;

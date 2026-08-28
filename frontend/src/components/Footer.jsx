import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Truck, RotateCcw, Headphones, Zap } from 'lucide-react';

const Footer = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="amazon-footer">
      {/* Back to Top */}
      <button className="back-to-top-btn" onClick={scrollToTop}>
        Back to top
      </button>

      {/* Feature Highlights */}
      <div className="footer-highlights">
        <div className="footer-highlight-item">
          <Zap size={24} color="#38bdf8" />
          <div>
            <h4>AI Dynamic Pricing</h4>
            <p>Real-time algorithmic lowest market prices</p>
          </div>
        </div>
        <div className="footer-highlight-item">
          <Truck size={24} color="#34d399" />
          <div>
            <h4>Fast Express Delivery</h4>
            <p>Reliable shipping to over 20,000 pincodes</p>
          </div>
        </div>
        <div className="footer-highlight-item">
          <RotateCcw size={24} color="#fbbf24" />
          <div>
            <h4>Easy 30-Day Returns</h4>
            <p>Instant refunds with hassle-free pickup</p>
          </div>
        </div>
        <div className="footer-highlight-item">
          <Headphones size={24} color="#f472b6" />
          <div>
            <h4>24/7 Support Center</h4>
            <p>Dedicated customer service & live assistance</p>
          </div>
        </div>
      </div>

      {/* Main Footer Links Columns */}
      <div className="footer-links-container">
        <div className="footer-col">
          <h3>Get to Know Us</h3>
          <ul>
            <li><Link to="/">About FluxCart</Link></li>
            <li><Link to="/sell">Sell on FluxCart</Link></li>
            <li><Link to="/deals">Today's Deals</Link></li>
            <li><Link to="/best-sellers">Best Sellers</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h3>Connect with Us</h3>
          <ul>
            <li><a href="https://twitter.com" target="_blank" rel="noreferrer">Twitter / X</a></li>
            <li><a href="https://facebook.com" target="_blank" rel="noreferrer">Facebook</a></li>
            <li><a href="https://instagram.com" target="_blank" rel="noreferrer">Instagram</a></li>
          </ul>
        </div>

        <div className="footer-col">
          <h3>Make Money with Us</h3>
          <ul>
            <li><Link to="/sell">Become a Seller</Link></li>
            <li><Link to="/sell">Seller Dashboard</Link></li>
            <li><Link to="/sell">Fulfilled by FluxCart</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h3>Let Us Help You</h3>
          <ul>
            <li><Link to="/help">Customer Service</Link></li>
            <li><Link to="/profile?tab=orders">Your Orders</Link></li>
            <li><Link to="/buy-again">Buy Again</Link></li>
            <li><Link to="/help">Returns & Replacements</Link></li>
          </ul>
        </div>
      </div>

      {/* Footer Bottom Bar */}
      <div className="footer-bottom">
        <div className="footer-logo">
          <span>Flux</span><span className="logo-accent">Cart</span> Marketplace
        </div>
        <p>© 2026 FluxCart Inc. All rights reserved. Powered by AI Dynamic Pricing Engine & Scikit-Learn.</p>
      </div>
    </footer>
  );
};

export default Footer;

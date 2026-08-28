import React from 'react';
import { useNavigate } from 'react-router-dom';

const CARDS = [
  {
    title: "Laptops & Computers",
    subtitle: "Apple, Dell, Lenovo & Gaming Rigs",
    category: "Electronics",
    subcategory: "Laptops",
    img: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=300&h=200&fit=crop",
    cta: "Shop Laptops"
  },
  {
    title: "Mobiles & Smart Devices",
    subtitle: "iPhone 15 Pro, Galaxy S24 & Pixel",
    category: "Electronics",
    subcategory: "Mobiles",
    img: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=300&h=200&fit=crop",
    cta: "Shop Mobiles"
  },
  {
    title: "Noise Cancelling Headphones",
    subtitle: "Sony, AirPods Pro & Bose Studio",
    category: "Electronics",
    subcategory: "Headphones",
    img: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&h=200&fit=crop",
    cta: "Shop Audio"
  },
  {
    title: "Home Appliances & Kitchen",
    subtitle: "Nespresso, Air Fryers & Dyson",
    category: "Home & Garden",
    img: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=300&h=200&fit=crop",
    cta: "Upgrade Home"
  }
];

const PromoBanners = () => {
  const navigate = useNavigate();

  const handleCardClick = (card) => {
    if (card.subcategory) {
      navigate(`/?category=${encodeURIComponent(card.category)}&subcategory=${encodeURIComponent(card.subcategory)}`);
    } else {
      navigate(`/?category=${encodeURIComponent(card.category)}`);
    }
  };

  return (
    <div className="promo-banners-grid">
      {CARDS.map((card, idx) => (
        <div key={idx} className="promo-card" onClick={() => handleCardClick(card)}>
          <h3 className="promo-title">{card.title}</h3>
          <p className="promo-subtitle">{card.subtitle}</p>
          <div className="promo-img-box">
            <img src={card.img} alt={card.title} />
          </div>
          <span className="promo-cta-link">{card.cta} →</span>
        </div>
      ))}
    </div>
  );
};

export default PromoBanners;

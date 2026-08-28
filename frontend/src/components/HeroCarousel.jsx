import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Sparkles, Zap, ShieldCheck } from 'lucide-react';

const SLIDES = [
  {
    id: 1,
    title: "Upgrade to Supercharged Tech",
    subtitle: "Up to 35% Off Apple MacBooks, iPhones & Pro Laptops",
    badge: "FLUXCART MEGA SALE",
    cta: "Shop Electronics",
    category: "Electronics",
    bg: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #312e81 100%)",
    image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=700&h=400&fit=crop"
  },
  {
    id: 2,
    title: "Today's Live AI Dynamic Deals",
    subtitle: "Real-time algorithmic discounts updated every 10 seconds",
    badge: "LIMITED STOCK DEALS",
    cta: "View Today's Deals",
    link: "/deals",
    bg: "linear-gradient(135deg, #18181b 0%, #3f3f46 50%, #0f172a 100%)",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700&h=400&fit=crop"
  },
  {
    id: 3,
    title: "New Season Fashion & Lifestyle",
    subtitle: "Discover Trending Apparel, Footwear & Designer Accessories",
    badge: "FRESH ARRIVALS",
    cta: "Explore Fashion",
    category: "Clothing",
    bg: "linear-gradient(135deg, #4c0519 0%, #881337 50%, #9f1239 100%)",
    image: "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=700&h=400&fit=crop"
  }
];

const HeroCarousel = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const slide = SLIDES[currentSlide];

  const handleCtaClick = () => {
    if (slide.link) {
      navigate(slide.link);
    } else if (slide.category) {
      navigate(`/?category=${encodeURIComponent(slide.category)}`);
    }
  };

  return (
    <div className="hero-carousel" style={{ background: slide.bg }}>
      <button
        className="carousel-arrow prev"
        onClick={() => setCurrentSlide((prev) => (prev - 1 + SLIDES.length) % SLIDES.length)}
      >
        <ChevronLeft size={24} />
      </button>

      <div className="carousel-inner">
        <div className="carousel-text-col">
          <span className="carousel-badge"><Sparkles size={14} /> {slide.badge}</span>
          <h1 className="carousel-title">{slide.title}</h1>
          <p className="carousel-subtitle">{slide.subtitle}</p>
          <div className="carousel-actions">
            <button className="carousel-cta-btn" onClick={handleCtaClick}>
              {slide.cta}
            </button>
          </div>
        </div>

        <div className="carousel-image-col">
          <img src={slide.image} alt={slide.title} />
        </div>
      </div>

      <button
        className="carousel-arrow next"
        onClick={() => setCurrentSlide((prev) => (prev + 1) % SLIDES.length)}
      >
        <ChevronRight size={24} />
      </button>

      <div className="carousel-dots">
        {SLIDES.map((s, idx) => (
          <span
            key={s.id}
            className={`carousel-dot ${idx === currentSlide ? 'active' : ''}`}
            onClick={() => setCurrentSlide(idx)}
          />
        ))}
      </div>
    </div>
  );
};

export default HeroCarousel;

import React, { useState, useEffect } from 'react';
import { cartService, userService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import toast from 'react-hot-toast';
import { ShoppingCart, Trash2, ArrowRight, Loader2, CheckCircle, Package, AlertTriangle, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatPrice } from '../../utils/format';
import CartCheckoutModal from '../../components/CartCheckoutModal';

const DEFAULT_IMG = 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=200&h=200&fit=crop';

const CartPage = () => {
  const { user } = useAuth();
  const { refreshCartCount } = useCart();
  const [cart, setCart] = useState({ items: [], grand_total: 0 });
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quantityErrors, setQuantityErrors] = useState({});
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);

  const loadCart = async () => {
    const data = await cartService.getCart();
    setCart(data || { items: [], grand_total: 0 });
    await refreshCartCount();
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        await loadCart();
        const recList = await userService.getRecommendations();
        setRecommendations(recList || []);
      } catch (err) {
        console.error("Failed to fetch cart", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleUpdateQuantity = async (productId, newQuantity) => {
    if (newQuantity <= 0) {
      await handleRemove(productId);
      return;
    }
    setQuantityErrors(prev => ({ ...prev, [productId]: '' }));
    try {
      await cartService.updateQuantity(productId, newQuantity);
      await loadCart();
    } catch (err) {
      setQuantityErrors(prev => ({ ...prev, [productId]: err.message }));
    }
  };

  const handleRemove = async (productId) => {
    try {
      await cartService.removeFromCart(productId);
      await loadCart();
      toast('Removed from cart', { icon: '🗑️' });
    } catch (err) {
      console.error("Failed to remove item", err);
    }
  };

  if (loading && (!cart.items || cart.items.length === 0)) return (
    <div style={{ display: 'flex', justifyContent: 'center', marginTop: '4rem' }}>
      <Loader2 className="animate-spin" size={48} color="#2563eb" />
    </div>
  );

  return (
    <div>
      <h1 style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1rem', fontWeight: 900 }}>
        <ShoppingCart size={32} /> Your Shopping Cart
      </h1>

      {!cart.items || cart.items.length === 0 ? (
        <div className="empty-state">
          <ShoppingCart size={56} color="var(--muted)" />
          <h3 style={{ margin: '0.5rem 0 0.25rem', fontWeight: 700, fontSize: '1.2rem' }}>Your cart is empty</h3>
          <p style={{ color: 'var(--muted)', margin: '0 0 1.25rem', fontSize: '0.95rem' }}>
            Looks like you haven't added anything yet. Start shopping to fill it up!
          </p>
          <Link to="/"><button style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: '0 auto' }}>Start Shopping <ArrowRight size={18} /></button></Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '2rem', alignItems: 'start' }}>

          {/* Cart Items */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {cart.items.map(item => (
              <div
                key={item.product_id || item.id}
                className="card"
                style={{ display: 'flex', gap: '1.2rem', alignItems: 'center', padding: '1.2rem', transition: 'none', transform: 'none' }}
              >
                <img
                  src={item.image_url || item.product?.image_url || DEFAULT_IMG}
                  onError={(e) => { e.target.onerror = null; e.target.src = DEFAULT_IMG; }}
                  alt={item.product_name || item.product?.name}
                  style={{ width: '84px', height: '84px', objectFit: 'cover', borderRadius: '10px', flexShrink: 0, border: '1px solid #e2e8f0' }}
                />

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: '800', fontSize: '1rem', color: '#0f172a', marginBottom: '0.35rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {item.product_name || item.product?.name || `Product #${item.product_id}`}
                  </div>
                  <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
                    <span className="badge badge-success" style={{ fontSize: '0.7rem', padding: '2px 8px', borderRadius: '4px', background: '#dcfce7', color: '#15803d', fontWeight: 800 }}>
                      ✓ Locked Price
                    </span>
                    <span style={{ color: '#0f172a', fontWeight: '800', fontSize: '1.05rem' }}>
                      {formatPrice(item.price_at_time || item.price)}
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.25rem', flexShrink: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
                    <button
                      type="button"
                      onClick={() => handleUpdateQuantity(item.product_id || item.product?.id, item.quantity - 1)}
                      style={{ padding: '0.4rem 0.75rem', background: '#f1f5f9', color: '#0f172a', border: 'none', minWidth: '34px', cursor: 'pointer', fontWeight: 800 }}
                    >−</button>
                    <span style={{ padding: '0 0.75rem', fontWeight: '800', color: '#0f172a', fontSize: '0.95rem' }}>{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => handleUpdateQuantity(item.product_id || item.product?.id, item.quantity + 1)}
                      style={{ padding: '0.4rem 0.75rem', background: '#f1f5f9', color: '#0f172a', border: 'none', minWidth: '34px', cursor: 'pointer', fontWeight: 800 }}
                    >+</button>
                  </div>
                  {quantityErrors[item.product_id || item.product?.id] && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.7rem', color: '#ef4444', maxWidth: '160px', textAlign: 'center', fontWeight: 600 }}>
                      <AlertTriangle size={12} style={{ flexShrink: 0 }} />
                      {quantityErrors[item.product_id || item.product?.id]}
                    </div>
                  )}
                </div>

                <div style={{ textAlign: 'right', minWidth: '90px', fontWeight: '800', fontSize: '1.1rem', color: '#0f172a', flexShrink: 0 }}>
                  {formatPrice((item.price_at_time || item.price || 0) * (item.quantity || 1))}
                </div>

                <button
                  type="button"
                  onClick={() => handleRemove(item.product_id || item.product?.id)}
                  style={{ background: '#fee2e2', color: '#dc2626', padding: '0.5rem', border: 'none', borderRadius: '8px', flexShrink: 0, cursor: 'pointer' }}
                  title="Remove item"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>

          {/* Order Summary Sidebar */}
          <div style={{ position: 'sticky', top: '100px' }}>
            <div className="card" style={{ transition: 'none', transform: 'none', padding: '1.5rem' }}>
              <h2 style={{ marginBottom: '1.25rem', fontSize: '1.25rem', fontWeight: 900 }}>Order Summary</h2>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem', color: '#475569' }}>
                <span>Subtotal ({cart.items.length} {cart.items.length === 1 ? 'item' : 'items'})</span>
                <span style={{ fontWeight: 700, color: '#0f172a' }}>{formatPrice(cart.grand_total)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem', color: '#475569' }}>
                <span>Standard Delivery</span>
                <span style={{ color: '#16a34a', fontWeight: 800 }}>FREE Express</span>
              </div>
              <div style={{ borderTop: '1px solid #e2e8f0', marginTop: '1rem', paddingTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <span style={{ fontSize: '1.1rem', fontWeight: 800 }}>Order Total</span>
                <span style={{ fontSize: '1.35rem', fontWeight: 900, color: '#0f172a' }}>{formatPrice(cart.grand_total)}</span>
              </div>

              <button
                type="button"
                onClick={() => setShowCheckoutModal(true)}
                style={{
                  width: '100%',
                  marginTop: '1.5rem',
                  padding: '0.9rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.75rem',
                  background: 'var(--header-accent, #febd69)',
                  color: '#111',
                  fontWeight: 900,
                  fontSize: '1rem',
                  borderRadius: '10px'
                }}
              >
                Proceed to Checkout ({cart.items.length} items) <ArrowRight size={20} />
              </button>

              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '1rem', fontSize: '0.75rem', color: '#64748b', justifyContent: 'center' }}>
                <ShieldCheck size={16} color="#16a34a" /> 100% Safe & Secure Checkout
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3-Step Checkout Wizard Modal with Address Selection/Creation */}
      {showCheckoutModal && (
        <CartCheckoutModal
          cart={cart}
          onClose={() => setShowCheckoutModal(false)}
          onOrderPlaced={() => {
            setCart({ items: [], grand_total: 0 });
          }}
        />
      )}

      {recommendations.length > 0 && (
        <section style={{ marginTop: '4rem' }}>
          <h2 style={{ marginBottom: '1.5rem', fontWeight: 900 }}>You might also like</h2>
          <div className="catalog-products-grid">
            {recommendations.slice(0, 5).map(product => (
              <Link to={`/product/${product.id}`} key={product.id} className="product-card-link">
                <div className="product-card">
                  <div className="card-image-wrapper">
                    <img src={product.image_url || DEFAULT_IMG} onError={(e) => { e.target.onerror = null; e.target.src = DEFAULT_IMG; }} alt={product.name} />
                  </div>
                  <div className="card-body">
                    <span className="card-meta">{product.brand || product.category}</span>
                    <h3 className="card-title">{product.name}</h3>
                    <div className="card-price-row">
                      <span className="current-price">{formatPrice(product.current_price)}</span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default CartPage;


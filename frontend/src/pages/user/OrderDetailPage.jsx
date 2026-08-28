import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { orderService } from '../../services/api';
import toast from 'react-hot-toast';
import {
  Loader2, Package, ArrowLeft, MapPin, XCircle,
  CheckCircle2, Truck, PackageCheck, FileText, CreditCard, Sparkles
} from 'lucide-react';

const formatPrice = (price) => `$${(price || 0).toFixed(2)}`;

const formatDate = (iso) => {
  if (!iso) return 'N/A';
  const d = new Date(iso);
  return d.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
};

const STEPS = [
  { key: 'PLACED', label: 'Order Placed', icon: PackageCheck },
  { key: 'PROCESSING', label: 'Processing', icon: Package },
  { key: 'SHIPPED', label: 'Shipped', icon: Truck },
  { key: 'DELIVERED', label: 'Delivered', icon: CheckCircle2 },
];

const STATUS_INDEX = { PLACED: 0, PROCESSING: 1, SHIPPED: 2, DELIVERED: 3, processing: 1, shipped: 2, delivered: 3 };

const TrackingBar = ({ status }) => {
  if (status === 'CANCELLED' || status === 'cancelled') {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '1.25rem', background: '#fef2f2', borderRadius: '10px', border: '1px solid #fecaca' }}>
        <XCircle size={28} color="#dc2626" />
        <div>
          <div style={{ fontWeight: 700, color: '#dc2626', fontSize: '1rem' }}>Order Cancelled</div>
          <div style={{ fontSize: '0.82rem', color: '#991b1b' }}>This order has been cancelled and stock has been restored.</div>
        </div>
      </div>
    );
  }

  const currentIdx = STATUS_INDEX[status] ?? 0;

  return (
    <div style={{ position: 'relative', display: 'flex', justifyContent: 'space-between', padding: '0 0.5rem' }}>
      <div style={{ position: 'absolute', top: '20px', left: '40px', right: '40px', height: '4px', background: 'var(--border-color)', borderRadius: '2px', zIndex: 0 }} />
      <div style={{ position: 'absolute', top: '20px', left: '40px', width: `${(currentIdx / (STEPS.length - 1)) * 90}%`, height: '4px', background: 'var(--success)', borderRadius: '2px', zIndex: 1, transition: 'width 0.5s ease' }} />

      {STEPS.map((step, idx) => {
        const done = idx <= currentIdx;
        const active = idx === currentIdx;
        const Icon = step.icon;
        return (
          <div key={step.key} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 2, flex: 1 }}>
            <div style={{
              width: '40px', height: '40px', borderRadius: '50%',
              background: done ? 'var(--success)' : '#ffffff',
              border: done ? 'none' : '2px solid var(--border-color)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'all 0.3s',
              boxShadow: active ? '0 0 0 4px rgba(16,185,129,0.2)' : 'none',
            }}>
              <Icon size={18} color={done ? 'white' : '#64748b'} />
            </div>
            <span style={{
              marginTop: '0.5rem', fontSize: '0.78rem', fontWeight: active ? 700 : 500,
              color: done ? 'var(--success)' : '#64748b', textAlign: 'center',
            }}>
              {step.label}
            </span>
          </div>
        );
      })}
    </div>
  );
};

const OrderDetailPage = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [cancelMsg, setCancelMsg] = useState('');
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const data = await orderService.getOrderDetail(id);
        setOrder(data);
      } catch (err) {
        setError(err.response?.data?.detail || 'Failed to load order');
      }
      setLoading(false);
    })();
  }, [id]);

  const handleDownloadInvoice = async () => {
    setDownloading(true);
    try {
      await orderService.downloadInvoice(order.id);
      toast.success('Invoice downloaded');
    } catch (err) {
      toast.error(err.message || 'Failed to download invoice');
    } finally {
      setDownloading(false);
    }
  };

  const handleCancel = async () => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    setCancelling(true);
    setCancelMsg('');
    try {
      await orderService.cancelOrder(order.id);
      setOrder(prev => ({ ...prev, order_status: 'CANCELLED', status: 'cancelled' }));
      setCancelMsg('Order cancelled successfully.');
    } catch (err) {
      setCancelMsg(err.response?.data?.detail || 'Failed to cancel');
    }
    setCancelling(false);
  };

  if (loading) {
    return (
      <div className="loading-spinner-wrapper">
        <Loader2 className="animate-spin" size={40} color="var(--secondary)" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div style={{ maxWidth: '700px', margin: '2rem auto', textAlign: 'center' }}>
        <div className="card" style={{ padding: '2rem' }}>
          <p style={{ color: '#ef4444', fontWeight: 600 }}>{error || 'Order not found'}</p>
          <Link to="/profile" style={{ color: 'var(--secondary)', fontWeight: 600 }}>Back to Profile</Link>
        </div>
      </div>
    );
  }

  let addr = null;
  if (order.delivery_address) {
    try {
      addr = typeof order.delivery_address === 'string' ? JSON.parse(order.delivery_address) : order.delivery_address;
    } catch {}
  }

  const orderNum = order.order_number || `#ORD-${order.id}`;
  const currentStatus = order.order_status || order.status || 'PLACED';

  return (
    <div style={{ maxWidth: '880px', margin: '0 auto', padding: '1rem 0' }}>
      <Link to="/profile" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--secondary)', textDecoration: 'none', fontWeight: 700, fontSize: '0.9rem', marginBottom: '1.5rem' }}>
        <ArrowLeft size={18} /> Back to My Orders
      </Link>

      {/* Order Header Card */}
      <div style={{ background: 'white', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '1.8rem', marginBottom: '1.5rem', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 900 }}>{orderNum}</h2>
            <div style={{ color: '#64748b', fontSize: '0.88rem', marginTop: '0.25rem' }}>Placed on {formatDate(order.created_at)}</div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <button
              onClick={handleDownloadInvoice}
              disabled={downloading}
              style={{
                display: 'flex', alignItems: 'center', gap: '0.4rem',
                background: '#f1f5f9', border: '1px solid #cbd5e1',
                color: '#334155', fontSize: '0.85rem', padding: '0.55rem 1rem', borderRadius: '8px', cursor: 'pointer', fontWeight: 700
              }}
            >
              {downloading ? <Loader2 size={14} className="animate-spin" /> : <FileText size={14} />} Invoice PDF
            </button>

            {(currentStatus === 'PLACED' || currentStatus === 'processing') && (
              <button
                onClick={handleCancel}
                disabled={cancelling}
                style={{
                  display: 'flex', alignItems: 'center', gap: '0.4rem',
                  background: '#fef2f2', border: '1px solid #fecaca',
                  color: '#ef4444', fontSize: '0.85rem', padding: '0.55rem 1rem', borderRadius: '8px', cursor: 'pointer', fontWeight: 700
                }}
              >
                {cancelling ? <Loader2 size={14} className="animate-spin" /> : <XCircle size={14} />} Cancel Order
              </button>
            )}
          </div>
        </div>

        {cancelMsg && (
          <div style={{ marginBottom: '1rem', padding: '0.6rem 1rem', borderRadius: '8px', fontSize: '0.85rem', fontWeight: 600, background: cancelMsg.includes('success') ? '#dcfce7' : '#fef2f2', color: cancelMsg.includes('success') ? '#10b981' : '#ef4444' }}>
            {cancelMsg}
          </div>
        )}

        <TrackingBar status={currentStatus} />
      </div>

      {/* Delivery Address Card */}
      {addr && (
        <div style={{ background: 'white', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '1.5rem', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
            <MapPin size={20} color="var(--secondary)" />
            <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800 }}>Delivery Address</h3>
          </div>
          <div style={{ color: '#475569', fontSize: '0.9rem', lineHeight: 1.7 }}>
            <strong style={{ color: '#0f172a', fontSize: '1rem' }}>{addr.name}</strong> ({addr.address_type || 'Home'})<br />
            {addr.address_line}{addr.address_line_2 ? `, ${addr.address_line_2}` : ''}<br />
            {addr.city}, {addr.state} {addr.pincode} • {addr.country || 'United States'}<br />
            Phone: {addr.phone}
          </div>
        </div>
      )}

      {/* Order Items */}
      <div style={{ background: 'white', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '1.5rem', marginBottom: '1.5rem' }}>
        <h3 style={{ margin: '0 0 1.2rem', fontSize: '1.1rem', fontWeight: 800 }}>
          Ordered Items ({order.items ? order.items.length : 0})
        </h3>

        {order.items && order.items.map((item, idx) => {
          const prod = item.product || {};
          const variant = item.variant || {};
          const img = prod.image_url || 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=300&h=300&fit=crop';
          const pPrice = item.price_at_time || item.price || prod.current_price || 0;

          return (
            <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '1.2rem', padding: '1rem 0', borderBottom: idx < order.items.length - 1 ? '1px solid #f1f5f9' : 'none' }}>
              <Link to={`/product/${item.product_id}`}>
                <div style={{ width: '80px', height: '80px', flexShrink: 0, borderRadius: '12px', overflow: 'hidden', background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                  <img src={img} alt={prod.name || 'Product'} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              </Link>

              <div style={{ flex: 1, minWidth: 0 }}>
                <Link to={`/product/${item.product_id}`} style={{ textDecoration: 'none', color: '#0f172a' }}>
                  <div style={{ fontWeight: 800, fontSize: '1rem' }}>{prod.name || item.product_name || `Product #${item.product_id}`}</div>
                </Link>
                {variant.name && (
                  <span style={{ fontSize: '0.78rem', background: '#e0e7ff', color: 'var(--secondary)', fontWeight: 700, padding: '2px 8px', borderRadius: '4px', display: 'inline-block', marginTop: '4px' }}>
                    Variant: {variant.name}
                  </span>
                )}
                <div style={{ color: '#64748b', fontSize: '0.85rem', marginTop: '0.3rem' }}>
                  Quantity: <strong>{item.quantity}</strong> × {formatPrice(pPrice)}
                </div>
              </div>

              <div style={{ fontWeight: 900, fontSize: '1.15rem', color: '#0f172a', flexShrink: 0 }}>
                {formatPrice(pPrice * item.quantity)}
              </div>
            </div>
          );
        })}

        {/* Totals Summary */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.5rem', paddingTop: '1.2rem', borderTop: '2px solid #e2e8f0', marginTop: '0.5rem' }}>
          <div style={{ display: 'flex', gap: '2rem', fontSize: '0.9rem', color: '#64748b' }}>
            <span>Shipping:</span>
            <span style={{ color: '#10b981', fontWeight: 700 }}>FREE</span>
          </div>
          <div style={{ display: 'flex', gap: '2rem', fontSize: '1.2rem', fontWeight: 900, color: '#0f172a' }}>
            <span>Total Amount Paid:</span>
            <span style={{ color: 'var(--secondary)' }}>{formatPrice(order.total_amount)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailPage;

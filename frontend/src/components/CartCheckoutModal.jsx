import React, { useState } from 'react';
import { ShoppingCart, ArrowRight, CheckCircle2, ShieldCheck, MapPin, Package, CreditCard, Sparkles, AlertTriangle } from 'lucide-react';
import AddressManager from './AddressManager';
import { cartService } from '../services/api';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/format';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const DEFAULT_IMG = 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=120&h=120&fit=crop';

const CartCheckoutModal = ({ cart, onClose, onOrderPlaced }) => {
  const navigate = useNavigate();
  const { refreshCartCount } = useCart();
  const [step, setStep] = useState(1); // 1: Address Selection, 2: Order Review, 3: Confirmation
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdOrder, setCreatedOrder] = useState(null);

  const subtotal = cart.grand_total || 0;
  const deliveryFee = 0.00;
  const totalAmount = subtotal + deliveryFee;
  const totalQuantity = (cart.items || []).reduce((sum, i) => sum + (i.quantity || 1), 0);

  const handleNextToReview = () => {
    if (!selectedAddress) {
      toast.error('Please select or add a delivery address to proceed');
      return;
    }
    setStep(2);
  };

  const handleConfirmOrder = async () => {
    if (!selectedAddress) {
      toast.error('Missing delivery address');
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await cartService.checkout(selectedAddress.id);
      setCreatedOrder(res);
      setStep(3);
      await refreshCartCount();
      if (onOrderPlaced) onOrderPlaced(res);
      toast.success('Order placed successfully!');
    } catch (err) {
      const msg = err.response?.data?.detail || err.message || 'Failed to place order';
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card buy-now-wizard-modal" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="wizard-modal-header">
          <div className="wizard-title-group">
            <ShoppingCart size={20} className="wizard-icon" />
            <h2>Cart Checkout & Delivery</h2>
          </div>
          <button type="button" className="close-btn" onClick={onClose}>✕</button>
        </div>

        {/* Stepper Bar */}
        <div className="wizard-stepper-bar">
          <div className={`step-item ${step >= 1 ? 'active' : ''} ${step > 1 ? 'completed' : ''}`}>
            <span className="step-num">1</span>
            <span className="step-name">Delivery Address</span>
          </div>
          <div className="step-connector"></div>
          <div className={`step-item ${step >= 2 ? 'active' : ''} ${step > 2 ? 'completed' : ''}`}>
            <span className="step-num">2</span>
            <span className="step-name">Order Review</span>
          </div>
          <div className="step-connector"></div>
          <div className={`step-item ${step >= 3 ? 'active' : ''}`}>
            <span className="step-num">3</span>
            <span className="step-name">Confirmation</span>
          </div>
        </div>

        {/* STEP 1: ADDRESS SELECTION & ADD NEW ADDRESS */}
        {step === 1 && (
          <div className="wizard-step-body">
            <AddressManager
              selectedAddressId={selectedAddress?.id}
              onSelectAddress={(addr) => setSelectedAddress(addr)}
            />

            <div className="wizard-footer-nav">
              <button type="button" className="btn-secondary" onClick={onClose}>
                Back to Cart
              </button>
              <button
                type="button"
                className="btn-primary"
                disabled={!selectedAddress}
                onClick={handleNextToReview}
              >
                Continue to Order Review <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: ORDER REVIEW */}
        {step === 2 && (
          <div className="wizard-step-body">
            <div className="order-review-split">
              {/* Items Summary */}
              <div className="review-left-col">
                <h4 className="review-section-title">
                  Items in Cart ({totalQuantity} {totalQuantity === 1 ? 'item' : 'items'})
                </h4>
                <div style={{ maxHeight: '240px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.25rem' }}>
                  {cart.items.map((item) => (
                    <div key={item.product_id || item.id} className="review-product-card" style={{ marginBottom: 0 }}>
                      <img
                        src={item.image_url || item.product?.image_url || DEFAULT_IMG}
                        alt={item.product_name || item.product?.name}
                        className="review-prod-img"
                        style={{ width: '60px', height: '60px' }}
                      />
                      <div className="review-prod-details">
                        <span className="review-brand">{item.product?.brand || item.product?.category || 'FluxCart'}</span>
                        <h4 className="review-prod-title" style={{ fontSize: '0.88rem', margin: '0.15rem 0' }}>
                          {item.product_name || item.product?.name}
                        </h4>
                        <div className="review-price-qty">
                          <span>Qty: <strong>{item.quantity}</strong></span>
                          <span className="unit-price-badge">{formatPrice(item.price_at_time || item.price)} each</span>
                        </div>
                      </div>
                      <div style={{ fontWeight: 800, color: '#0f172a', alignSelf: 'center' }}>
                        {formatPrice((item.price_at_time || item.price || 0) * (item.quantity || 1))}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Shipping Destination */}
                <div className="review-shipping-preview">
                  <h4 className="review-section-title">Shipping To</h4>
                  <div className="selected-address-box">
                    <MapPin size={18} className="map-icon" />
                    <div>
                      <strong>{selectedAddress.name} ({selectedAddress.address_type || 'Home'})</strong>
                      <p>
                        {selectedAddress.address_line}
                        {selectedAddress.address_line_2 ? `, ${selectedAddress.address_line_2}` : ''}, {selectedAddress.city}, {selectedAddress.state} {selectedAddress.pincode}
                      </p>
                      <span className="phone-sub">Phone: {selectedAddress.phone}</span>
                    </div>
                    <button type="button" className="btn-change-addr" onClick={() => setStep(1)}>
                      Change Address
                    </button>
                  </div>
                </div>
              </div>

              {/* Payment Summary */}
              <div className="review-right-col">
                <div className="order-summary-box">
                  <h4>Payment Summary</h4>
                  <div className="summary-row">
                    <span>Items Subtotal</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                  <div className="summary-row">
                    <span>Delivery</span>
                    <span className="free-shipping">FREE Express</span>
                  </div>
                  <div className="summary-divider"></div>
                  <div className="summary-row total">
                    <span>Total Amount</span>
                    <span>{formatPrice(totalAmount)}</span>
                  </div>

                  <div className="trust-checkout-note">
                    <ShieldCheck size={16} /> Server Dynamic Price & Inventory Revalidated
                  </div>
                </div>
              </div>
            </div>

            <div className="wizard-footer-nav">
              <button type="button" className="btn-secondary" onClick={() => setStep(1)}>
                Back
              </button>
              <button
                type="button"
                className="btn-confirm-order"
                disabled={isSubmitting}
                onClick={handleConfirmOrder}
              >
                {isSubmitting ? 'Placing Order...' : `Confirm Order (${formatPrice(totalAmount)})`}
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: ORDER CONFIRMATION */}
        {step === 3 && createdOrder && (
          <div className="wizard-step-body confirmation-step-view">
            <div className="confirmation-hero-box">
              <div className="success-check-circle">
                <CheckCircle2 size={48} color="#10b981" />
              </div>
              <h2>Order Placed Successfully!</h2>
              <p className="order-number-banner">
                Order ID: <strong>{createdOrder.order_number || `#ORD-${createdOrder.order_id || createdOrder.id}`}</strong>
              </p>
            </div>

            <div className="confirmation-details-grid">
              <div className="conf-detail-card">
                <Package size={20} className="conf-icon" />
                <div>
                  <span className="conf-label">Order Status</span>
                  <strong className="conf-val status-placed">{createdOrder.order_status || 'PLACED'}</strong>
                </div>
              </div>
              <div className="conf-detail-card">
                <CreditCard size={20} className="conf-icon" />
                <div>
                  <span className="conf-label">Payment Status</span>
                  <strong className="conf-val status-pending">{createdOrder.payment_status || 'PENDING'}</strong>
                </div>
              </div>
              <div className="conf-detail-card">
                <Sparkles size={20} className="conf-icon" />
                <div>
                  <span className="conf-label">Total Paid</span>
                  <strong className="conf-val price-highlight">{formatPrice(totalAmount)}</strong>
                </div>
              </div>
            </div>

            <div className="confirmation-address-summary">
              <h4>Delivery Destination</h4>
              <p>{selectedAddress.name} • {selectedAddress.address_line}, {selectedAddress.city}, {selectedAddress.state} {selectedAddress.pincode}</p>
            </div>

            <div className="confirmation-actions-row">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  onClose();
                  navigate('/');
                }}
              >
                Continue Shopping
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  onClose();
                  const targetId = createdOrder.order_id || createdOrder.id;
                  if (targetId) {
                    navigate(`/order/${targetId}`);
                  } else {
                    navigate('/profile?tab=orders');
                  }
                }}
              >
                View Order Details
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartCheckoutModal;

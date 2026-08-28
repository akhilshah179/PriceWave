import React, { useState } from 'react';
import { ShoppingBag, ArrowRight, CheckCircle2, ShieldCheck, MapPin, Package, CreditCard, Sparkles } from 'lucide-react';
import AddressManager from './AddressManager';
import { orderService } from '../services/api';
import { formatPrice } from '../utils/format';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const BuyNowModal = ({ product, selectedVariant, quantity = 1, onClose }) => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1: Address, 2: Review, 3: Confirmed
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdOrder, setCreatedOrder] = useState(null);

  const unitPrice = selectedVariant
    ? product.current_price + (selectedVariant.price_modifier || 0)
    : product.current_price;

  const originalUnitPrice = selectedVariant
    ? product.base_price + (selectedVariant.price_modifier || 0)
    : product.base_price;

  const subtotal = unitPrice * quantity;
  const deliveryFee = 0.00;
  const totalAmount = subtotal + deliveryFee;

  const hasDiscount = originalUnitPrice > unitPrice;
  const savingsAmount = hasDiscount ? ((originalUnitPrice - unitPrice) * quantity).toFixed(2) : '0.00';

  const handleNextToReview = () => {
    if (!selectedAddress) {
      toast.error('Please select or add a delivery address');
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
      const order = await orderService.buyNow({
        product_id: product.id,
        variant_id: selectedVariant ? selectedVariant.id : null,
        quantity,
        address_id: selectedAddress.id
      });
      setCreatedOrder(order);
      setStep(3);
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
            <ShoppingBag size={20} className="wizard-icon" />
            <h2>Direct Buy Now Checkout</h2>
          </div>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        {/* Step Stepper Progress */}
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

        {/* STEP 1: ADDRESS SELECTION */}
        {step === 1 && (
          <div className="wizard-step-body">
            <AddressManager
              selectedAddressId={selectedAddress?.id}
              onSelectAddress={(addr) => setSelectedAddress(addr)}
            />

            <div className="wizard-footer-nav">
              <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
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
              {/* Product summary card */}
              <div className="review-left-col">
                <h4 className="review-section-title">Item Summary</h4>
                <div className="review-product-card">
                  <img src={product.image_url} alt={product.name} className="review-prod-img" />
                  <div className="review-prod-details">
                    <span className="review-brand">{product.brand || 'FluxCart'}</span>
                    <h4 className="review-prod-title">{product.name}</h4>
                    {selectedVariant && (
                      <span className="review-variant-tag">Variant: {selectedVariant.name}</span>
                    )}
                    <div className="review-price-qty">
                      <span>Qty: <strong>{quantity}</strong></span>
                      <span className="unit-price-badge">{formatPrice(unitPrice)} each</span>
                    </div>
                  </div>
                </div>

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
                    <button type="button" className="btn-change-addr" onClick={() => setStep(1)}>Change</button>
                  </div>
                </div>
              </div>

              {/* Price summary sidebar */}
              <div className="review-right-col">
                <div className="order-summary-box">
                  <h4>Payment Summary</h4>
                  <div className="summary-row">
                    <span>Item Subtotal ({quantity} item)</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                  {hasDiscount && (
                    <div className="summary-row discount">
                      <span>Total Savings</span>
                      <span>-{formatPrice(parseFloat(savingsAmount))}</span>
                    </div>
                  )}
                  <div className="summary-row">
                    <span>Delivery Fee</span>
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
              <button type="button" className="btn-secondary" onClick={() => setStep(1)}>Back</button>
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
                Order ID: <strong>{createdOrder.order_number || `#ORD-${createdOrder.id}`}</strong>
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
                  <strong className="conf-val price-highlight">{formatPrice(createdOrder.total_amount)}</strong>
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
                  navigate(`/order/${createdOrder.id}`);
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

export default BuyNowModal;

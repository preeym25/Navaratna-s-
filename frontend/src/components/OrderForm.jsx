import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import OrderReceiptModal from './OrderReceiptModal';
import { useCart } from '../context/CartContext';
import { submitOrder, fetchMenu } from '../services/api';
import { SAMPLE_MENU } from '../data/sampleMenu';

/**
 * OrderForm Component
 * Manages checkout for multi-item orders:
 * - Collects customer details once per order (name, mobile, address)
 * - Connects directly to Node.js/Express/MongoDB backend (POST /api/orders)
 * - Renders all items currently in cart with image, unit price, quantity steppers, remove buttons, and item subtotals
 * - Provides live immediate recalculation of subtotal, tax, delivery fee, and grand total
 * - Handles empty cart states, validation, loading states, error alerts, and authoritative backend confirmation
 *
 * @param {Object} props
 * @param {string} [props.preSelectedItemId] - Dish ID passed via route navigation
 * @param {Array} [props.menuItems] - Available menu items list override
 */
export default function OrderForm({
  preSelectedItemId,
  menuItems: propMenuItems
}) {
  const shouldReduceMotion = useReducedMotion();
  const {
    cartItems,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    totalItemCount,
    subtotal,
    taxAmount,
    deliveryFee,
    grandTotal
  } = useCart();

  // Menu items list (loaded from backend or prop)
  const [availableDishes, setAvailableDishes] = useState(propMenuItems || SAMPLE_MENU);

  // Customer Contact & Delivery State (collected once per order)
  const [customerName, setCustomerName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');

  // Quick dish adder state
  const [quickAddDishId, setQuickAddDishId] = useState('');

  // Validation & Processing State
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  // Load latest dishes from MongoDB backend for the quick-adder dropdown
  useEffect(() => {
    if (propMenuItems) {
      setAvailableDishes(propMenuItems);
      return;
    }
    let isMounted = true;
    fetchMenu()
      .then((dishes) => {
        if (isMounted && dishes && dishes.length > 0) {
          setAvailableDishes(dishes);
        }
      })
      .catch(() => {
        // Fall back gracefully to sample menu
      });
    return () => {
      isMounted = false;
    };
  }, [propMenuItems]);

  // If navigated with a preSelectedItemId and cart doesn't have it yet, add it
  useEffect(() => {
    if (preSelectedItemId) {
      const alreadyPresent = cartItems.some(
        (ci) => (ci.item._id || ci.item.id) === preSelectedItemId
      );
      if (!alreadyPresent) {
        const dishToAdd = availableDishes.find(
          (d) => (d._id || d.id) === preSelectedItemId
        );
        if (dishToAdd) {
          addToCart(dishToAdd, 1);
        }
      }
    }
  }, [preSelectedItemId, availableDishes]);

  // Handle adding another dish directly from the checkout screen
  const handleQuickAdd = (e) => {
    e.preventDefault();
    if (!quickAddDishId) return;
    const dish = availableDishes.find((d) => (d._id || d.id) === quickAddDishId);
    if (dish) {
      addToCart(dish, 1);
      setQuickAddDishId('');
    }
  };

  // Form Validation
  const validateForm = () => {
    const newErrors = {};

    if (cartItems.length === 0) {
      newErrors.cart = 'Your cart is empty. Please add at least one dish before checking out.';
    }

    if (!customerName.trim()) {
      newErrors.customerName = 'Please enter your full name.';
    } else if (customerName.trim().length < 2) {
      newErrors.customerName = 'Name must be at least 2 characters long.';
    }

    const cleanPhone = mobileNumber.replace(/\D/g, '');
    if (!mobileNumber.trim()) {
      newErrors.mobileNumber = 'Please enter your 10-digit mobile number.';
    } else if (cleanPhone.length !== 10) {
      newErrors.mobileNumber = 'Please enter a valid 10-digit Indian phone number.';
    }

    if (!deliveryAddress.trim()) {
      newErrors.deliveryAddress = 'Please enter your complete delivery address.';
    } else if (deliveryAddress.trim().length < 8) {
      newErrors.deliveryAddress = 'Address must include street/colony details (min 8 characters).';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Order Submission Handler
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSubmitting) return; // Prevent repeated double submissions

    setSubmitError(null);

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const cleanPhone = mobileNumber.replace(/\D/g, '');
      const idempotencyKey = `IDEMP-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

      // Structure backend-compliant order payload
      const backendPayload = {
        customerName: customerName.trim(),
        mobileNumber: cleanPhone,
        deliveryAddress: deliveryAddress.trim(),
        idempotencyKey,
        items: cartItems.map((ci) => ({
          menuItemId: ci.item._id || ci.item.id,
          quantity: ci.quantity
        }))
      };

      // Submit to Express backend (POST /api/orders)
      const savedOrder = await submitOrder(backendPayload);

      // Successfully processed by server & MongoDB
      setConfirmedOrder(savedOrder);
      clearCart();

      // Reset customer form
      setCustomerName('');
      setMobileNumber('');
      setDeliveryAddress('');
      setErrors({});
    } catch (err) {
      console.error('[OrderForm] Backend submission error:', err);
      setSubmitError(
        err.message || 'Failed to confirm order with Navaratna’s kitchen. Please check your connection and try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="order-form-container" id="navaratnas-order-form">
      {/* Empty Cart Notice */}
      {cartItems.length === 0 && !confirmedOrder && (
        <div className="order-empty-banner">
          <div className="empty-cart-icon">🛒</div>
          <h3>Your Order Cart is Empty</h3>
          <p>
            You have not added any dishes to your order yet.
            Browse our royal menu to select curries, breads, biryanis and desserts.
          </p>
          <Link to="/menu" className="btn-primary" style={{ marginTop: '1rem' }}>
            Explore Navaratna's Menu ➔
          </Link>
        </div>
      )}

      {/* Main Order Grid */}
      <div className="order-layout-grid">
        {/* Left Side: Single Customer Details Form */}
        <motion.div
          className="order-form-card"
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="order-form-header">
            <h2>Customer &amp; Delivery Details</h2>
            <p>
              Please enter your details once for all {totalItemCount} {totalItemCount === 1 ? 'item' : 'items'} in your order.
            </p>
          </div>

          {submitError && (
            <div className="form-submit-error" role="alert">
              ⚠️ {submitError}
            </div>
          )}

          {errors.cart && (
            <div className="form-submit-error" role="alert">
              ⚠️ {errors.cart}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            {/* Customer Full Name */}
            <div className="form-group">
              <label htmlFor="customer-name" className="form-label">
                Full Name <span className="req">*</span>
              </label>
              <input
                type="text"
                id="customer-name"
                name="customerName"
                className={`form-input ${errors.customerName ? 'error' : ''}`}
                placeholder="e.g. Vikramaditya Sharma"
                value={customerName}
                onChange={(e) => {
                  setCustomerName(e.target.value);
                  if (errors.customerName) setErrors((prev) => ({ ...prev, customerName: null }));
                }}
                disabled={isSubmitting}
                required
              />
              {errors.customerName && (
                <div className="field-error-message" role="alert">
                  {errors.customerName}
                </div>
              )}
            </div>

            {/* Mobile Contact Number */}
            <div className="form-group">
              <label htmlFor="customer-mobile" className="form-label">
                Mobile Number (10 digits) <span className="req">*</span>
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type="tel"
                  id="customer-mobile"
                  name="mobileNumber"
                  className={`form-input ${errors.mobileNumber ? 'error' : ''}`}
                  placeholder="e.g. 9876543210"
                  maxLength={10}
                  value={mobileNumber}
                  onChange={(e) => {
                    setMobileNumber(e.target.value);
                    if (errors.mobileNumber) setErrors((prev) => ({ ...prev, mobileNumber: null }));
                  }}
                  disabled={isSubmitting}
                  required
                />
              </div>
              {errors.mobileNumber && (
                <div className="field-error-message" role="alert">
                  {errors.mobileNumber}
                </div>
              )}
            </div>

            {/* Complete Delivery Address */}
            <div className="form-group">
              <label htmlFor="delivery-address" className="form-label">
                Delivery Address <span className="req">*</span>
              </label>
              <textarea
                id="delivery-address"
                name="deliveryAddress"
                rows={3}
                className={`form-textarea ${errors.deliveryAddress ? 'error' : ''}`}
                placeholder="House / Flat No., Apartment / Building, Street, Landmark, Pincode"
                value={deliveryAddress}
                onChange={(e) => {
                  setDeliveryAddress(e.target.value);
                  if (errors.deliveryAddress) setErrors((prev) => ({ ...prev, deliveryAddress: null }));
                }}
                disabled={isSubmitting}
                required
              />
              {errors.deliveryAddress && (
                <div className="field-error-message" role="alert">
                  {errors.deliveryAddress}
                </div>
              )}
            </div>

            {/* Quick Dish Adder */}
            <div className="quick-add-box">
              <label htmlFor="quick-dish-select" style={{ fontSize: '0.88rem', fontWeight: 600, display: 'block', marginBottom: '0.4rem' }}>
                + Add another dish to this order:
              </label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <select
                  id="quick-dish-select"
                  className="form-select"
                  style={{ flex: 1 }}
                  value={quickAddDishId}
                  onChange={(e) => setQuickAddDishId(e.target.value)}
                >
                  <option value="">-- Choose dish from menu --</option>
                  {availableDishes.map((dish) => {
                    const dishId = dish._id || dish.id;
                    return (
                      <option key={dishId} value={dishId}>
                        {dish.name} (₹{dish.price})
                      </option>
                    );
                  })}
                </select>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
                  onClick={handleQuickAdd}
                  disabled={!quickAddDishId}
                >
                  Add
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <div style={{ marginTop: '2.25rem' }}>
              <button
                type="submit"
                className="btn-place-order"
                id="place-order-submit-btn"
                disabled={isSubmitting || cartItems.length === 0}
              >
                {isSubmitting ? (
                  <>
                    <span className="spinner-icon" aria-hidden="true">⏳</span>
                    Confirming with Navaratna's Kitchen Database...
                  </>
                ) : (
                  `Place Order for ${totalItemCount} Items — ₹${grandTotal}`
                )}
              </button>
              <p className="order-guarantee-note">
                🔒 Direct kitchen dispatch • Warm contactless delivery • MongoDB confirmed
              </p>
            </div>
          </form>
        </motion.div>

        {/* Right Side: Multi-Item Order Cart & Live Bill Breakdown */}
        <aside className="order-summary-sidebar" aria-label="Order Cart Summary">
          <div className="order-summary-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border-subtle)' }}>
              <h3 className="order-summary-title" style={{ margin: 0, padding: 0, border: 'none' }}>
                Your Selected Dishes ({totalItemCount})
              </h3>
              {cartItems.length > 0 && (
                <button
                  type="button"
                  className="cart-clear-link"
                  onClick={clearCart}
                  title="Remove all items from order"
                >
                  Clear All
                </button>
              )}
            </div>

            {/* Multi-Item List */}
            {cartItems.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', padding: '1rem 0' }}>
                No dishes in cart. Select items from the menu.
              </p>
            ) : (
              <div className="order-cart-items-scroll">
                {cartItems.map(({ item, quantity }) => {
                  const itemId = item._id || item.id;
                  const itemSubtotal = item.price * quantity;

                  return (
                    <div key={itemId} className="order-cart-item-row" id={`order-item-row-${itemId}`}>
                      <img
                        src={item.image}
                        alt={item.name}
                        className="order-cart-item-img"
                      />

                      <div className="order-cart-item-info">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <h4 className="order-cart-item-name">{item.name}</h4>
                          <button
                            type="button"
                            className="order-cart-item-remove"
                            onClick={() => removeFromCart(itemId)}
                            aria-label={`Remove ${item.name}`}
                            title="Remove item"
                          >
                            ✕
                          </button>
                        </div>

                        <div className="order-cart-item-unit">
                          ₹{item.price} each
                        </div>

                        <div className="order-cart-item-bottom">
                          {/* Stepper with minimum 1 */}
                          <div className="cart-stepper small">
                            <button
                              type="button"
                              className="cart-stepper-btn"
                              onClick={() => updateQuantity(itemId, quantity - 1)}
                              disabled={quantity <= 1}
                              aria-label={`Decrease ${item.name}`}
                            >
                              −
                            </button>
                            <span className="cart-stepper-qty">{quantity}</span>
                            <button
                              type="button"
                              className="cart-stepper-btn"
                              onClick={() => updateQuantity(itemId, quantity + 1)}
                              disabled={quantity >= 50}
                              aria-label={`Increase ${item.name}`}
                            >
                              +
                            </button>
                          </div>

                          {/* Item Subtotal */}
                          <div className="order-cart-item-subtotal">
                            ₹{itemSubtotal}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Live Authoritative Bill Calculation Breakdown */}
            <div className="summary-calc-rows" style={{ marginTop: '1.25rem' }}>
              <div className="summary-row">
                <span>Items Subtotal ({totalItemCount} portions)</span>
                <span>₹{subtotal}</span>
              </div>

              <div className="summary-row">
                <span>Restaurant GST (5%)</span>
                <span>₹{taxAmount}</span>
              </div>

              <div className="summary-row">
                <span>Delivery Packaging &amp; Fee</span>
                <span>
                  {deliveryFee === 0 ? (
                    <span style={{ color: 'var(--status-veg)', fontWeight: 700 }}>FREE</span>
                  ) : (
                    `₹${deliveryFee}`
                  )}
                </span>
              </div>

              {/* Authoritative Grand Total */}
              <div className="summary-row total-row">
                <span>Grand Total:</span>
                <span className="total-amount" id="authoritative-total-amount">
                  ₹{grandTotal}
                </span>
              </div>
            </div>

            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.5, marginTop: '0.85rem' }}>
              💡 <em>Free delivery is automatically applied on orders above ₹499!</em>
            </div>
          </div>
        </aside>
      </div>

      {/* Confirmation Receipt Modal (rendered conditionally upon confirmed order) */}
      {confirmedOrder && (
        <OrderReceiptModal
          orderData={confirmedOrder}
          onClose={() => setConfirmedOrder(null)}
        />
      )}
    </div>
  );
}

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useCart } from '../context/CartContext';

/**
 * CartDrawer Component
 * Slide-out cart interface showing:
 * - Food image and item name
 * - Unit price
 * - Quantity increment and decrement controls (min 1)
 * - Remove item button
 * - Individual item subtotal
 * - Total number of items
 * - Subtotal, GST, Delivery fee and Grand total
 * - Checkout button that routes to the Order Form
 */
export default function CartDrawer() {
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();
  const {
    cartItems,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    totalItemCount,
    subtotal,
    taxAmount,
    deliveryFee,
    grandTotal
  } = useCart();

  const handleProceedToCheckout = () => {
    closeCart();
    navigate('/order');
  };

  const handleExploreMenu = () => {
    closeCart();
    navigate('/menu');
  };

  if (!isCartOpen) return null;

  return (
    <AnimatePresence>
      <div
        className="cart-overlay"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
        onClick={closeCart}
      >
        <motion.div
          className="cart-drawer"
          onClick={(e) => e.stopPropagation()} // Prevent closing on inner drawer clicks
          initial={shouldReduceMotion ? { opacity: 1 } : { x: '100%' }}
          animate={{ x: 0 }}
          exit={shouldReduceMotion ? { opacity: 0 } : { x: '100%' }}
          transition={{ type: 'tween', duration: 0.3 }}
        >
          {/* Drawer Header */}
          <div className="cart-header">
            <div className="cart-header-title">
              <span className="cart-icon-badge" aria-hidden="true">🛒</span>
              <div>
                <h3 id="cart-drawer-title">Your Order Cart</h3>
                <span className="cart-items-count-badge">
                  {totalItemCount} {totalItemCount === 1 ? 'item' : 'items'}
                </span>
              </div>
            </div>

            <button
              type="button"
              className="cart-close-btn"
              onClick={closeCart}
              aria-label="Close cart"
            >
              ✕
            </button>
          </div>

          {/* Drawer Body */}
          <div className="cart-body">
            {cartItems.length === 0 ? (
              <div className="cart-empty-state">
                <div className="cart-empty-icon" aria-hidden="true">🍲</div>
                <h4>Your Cart is Empty</h4>
                <p>
                  Explore our royal menu to add rich curries, tandoori breads, and fragrant biryanis to your order.
                </p>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={handleExploreMenu}
                  style={{ marginTop: '1.25rem' }}
                >
                  Explore Royal Menu ➔
                </button>
              </div>
            ) : (
              <div className="cart-items-list">
                {cartItems.map(({ item, quantity }) => {
                  const itemSubtotal = item.price * quantity;

                  return (
                    <motion.div
                      key={item.id}
                      className="cart-item-row"
                      layout={!shouldReduceMotion}
                      initial={shouldReduceMotion ? {} : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="cart-item-img"
                      />

                      <div className="cart-item-details">
                        <div className="cart-item-top">
                          <h4 className="cart-item-name">{item.name}</h4>
                          <button
                            type="button"
                            className="cart-item-remove-btn"
                            onClick={() => removeFromCart(item.id)}
                            aria-label={`Remove ${item.name} from cart`}
                            title="Remove item"
                          >
                            🗑️
                          </button>
                        </div>

                        <div className="cart-item-unit-price">
                          ₹{item.price} each
                        </div>

                        <div className="cart-item-controls">
                          {/* Quantity Stepper */}
                          <div className="cart-stepper">
                            <button
                              type="button"
                              className="cart-stepper-btn"
                              onClick={() => updateQuantity(item.id, quantity - 1)}
                              disabled={quantity <= 1}
                              aria-label={`Decrease quantity of ${item.name}`}
                            >
                              −
                            </button>
                            <span
                              className="cart-stepper-qty"
                              aria-label={`Quantity: ${quantity}`}
                            >
                              {quantity}
                            </span>
                            <button
                              type="button"
                              className="cart-stepper-btn"
                              onClick={() => updateQuantity(item.id, quantity + 1)}
                              disabled={quantity >= 50}
                              aria-label={`Increase quantity of ${item.name}`}
                            >
                              +
                            </button>
                          </div>

                          {/* Individual Item Subtotal */}
                          <div className="cart-item-subtotal">
                            ₹{itemSubtotal}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Drawer Footer with Calculations & Checkout */}
          {cartItems.length > 0 && (
            <div className="cart-footer">
              <div className="cart-calculation-summary">
                <div className="cart-calc-row">
                  <span>Subtotal ({totalItemCount} items)</span>
                  <span>₹{subtotal}</span>
                </div>
                <div className="cart-calc-row">
                  <span>Restaurant GST (5%)</span>
                  <span>₹{taxAmount}</span>
                </div>
                <div className="cart-calc-row">
                  <span>Delivery Packaging</span>
                  <span>
                    {deliveryFee === 0 ? (
                      <span style={{ color: 'var(--status-veg)', fontWeight: 700 }}>FREE</span>
                    ) : (
                      `₹${deliveryFee}`
                    )}
                  </span>
                </div>
                <div className="cart-calc-row grand-total-row">
                  <span>Grand Total</span>
                  <span className="cart-grand-total">₹{grandTotal}</span>
                </div>
              </div>

              <button
                type="button"
                className="btn-checkout"
                onClick={handleProceedToCheckout}
                id="cart-proceed-checkout-btn"
              >
                Proceed to Checkout ({totalItemCount} items) ➔
              </button>

              <button
                type="button"
                className="cart-clear-btn"
                onClick={clearCart}
              >
                Clear Cart
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

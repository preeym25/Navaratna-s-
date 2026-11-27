import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';

/**
 * OrderReceiptModal Component
 * Renders an accessible receipt modal displaying all items in the placed order,
 * customer information, individual item breakdowns, and authoritative total.
 *
 * @param {Object} props.orderData - Details of the placed order (including multiple items)
 * @param {Function} props.onClose - Modal close handler
 */
export default function OrderReceiptModal({ orderData, onClose }) {
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();

  if (!orderData) return null;

  const handleDoneAndReturn = () => {
    onClose();
    navigate('/menu');
  };

  // Support both multi-item structure and single-item legacy fallback
  const itemsList = orderData.items || (orderData.foodItem ? [{
    id: orderData.foodItem.id,
    name: orderData.foodItem.name,
    price: orderData.foodItem.price,
    quantity: orderData.quantity || 1,
    subtotal: orderData.foodItem.price * (orderData.quantity || 1)
  }] : []);

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-receipt-title"
      onClick={onClose}
    >
      <motion.div
        className="receipt-modal"
        style={{ maxWidth: '580px' }}
        onClick={(e) => e.stopPropagation()} // Prevent accidental close on card click
        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9 }}
        transition={{ duration: 0.3 }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close receipt modal"
          style={{
            position: 'absolute',
            top: '16px',
            right: '16px',
            fontSize: '1.25rem',
            color: 'var(--text-muted)',
            cursor: 'pointer',
            padding: '4px 8px',
            borderRadius: '50%'
          }}
        >
          ✕
        </button>

        <div className="receipt-badge-success" aria-hidden="true">
          ✓
        </div>

        <h3 id="modal-receipt-title" className="receipt-title">
          Royal Order Confirmed!
        </h3>
        <p className="receipt-subtitle">
          Thank you, <strong>{orderData.customerName}</strong>! Navaratna's master chefs have received your multi-item order.
        </p>

        {/* Order Reference & Customer Info */}
        <div className="receipt-details-table">
          <div className="receipt-detail-item">
            <span className="receipt-detail-label">Order Reference:</span>
            <span className="receipt-detail-value" style={{ color: 'var(--accent-primary)', fontWeight: 700 }}>
              {orderData.orderId}
            </span>
          </div>

          <div className="receipt-detail-item">
            <span className="receipt-detail-label">Customer:</span>
            <span className="receipt-detail-value">{orderData.customerName}</span>
          </div>

          <div className="receipt-detail-item">
            <span className="receipt-detail-label">Mobile Number:</span>
            <span className="receipt-detail-value">+91 {orderData.mobileNumber}</span>
          </div>

          <div className="receipt-detail-item">
            <span className="receipt-detail-label">Delivery Address:</span>
            <span className="receipt-detail-value" style={{ maxWidth: '260px' }}>
              {orderData.deliveryAddress}
            </span>
          </div>

          <div className="receipt-detail-item">
            <span className="receipt-detail-label">Estimated Delivery:</span>
            <span className="receipt-detail-value" style={{ color: 'var(--status-veg)' }}>
              30 – 40 Mins (Hot &amp; Fresh)
            </span>
          </div>
        </div>

        {/* Ordered Items Breakdown */}
        <div style={{ marginBottom: '1.25rem' }}>
          <h4 style={{ fontSize: '0.95rem', marginBottom: '0.65rem', color: 'var(--text-primary)' }}>
            Ordered Dishes ({itemsList.length} items):
          </h4>
          <div className="receipt-items-breakdown" style={{
            maxHeight: '180px',
            overflowY: 'auto',
            background: 'var(--bg-primary)',
            borderRadius: 'var(--radius-md)',
            padding: '0.75rem 1rem',
            border: '1px solid var(--border-subtle)'
          }}>
            {itemsList.map((itm, idx) => (
              <div
                key={itm.id || idx}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '0.45rem 0',
                  borderBottom: idx === itemsList.length - 1 ? 'none' : '1px solid rgba(0,0,0,0.05)',
                  fontSize: '0.88rem'
                }}
              >
                <div>
                  <strong>{itm.name}</strong> × {itm.quantity}
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginLeft: '0.5rem' }}>
                    (₹{itm.price} each)
                  </span>
                </div>
                <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                  ₹{itm.subtotal || itm.price * itm.quantity}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Total Amount Highlight */}
        <div className="receipt-total-highlight">
          <span>Authoritative Total Paid / Due:</span>
          <span style={{ fontSize: '1.25rem' }}>₹{orderData.totalAmount}</span>
        </div>

        <button
          type="button"
          className="receipt-close-btn"
          onClick={handleDoneAndReturn}
          id="receipt-done-btn"
        >
          Done &amp; Return to Menu
        </button>
      </motion.div>
    </div>
  );
}

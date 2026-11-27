import React from 'react';
import { useLocation } from 'react-router-dom';
import OrderForm from '../components/OrderForm';

/**
 * OrderPage Component
 * Dedicated food ordering page with auto-calculating total and validation.
 */
export default function OrderPage() {
  const location = useLocation();
  const preSelectedItemId = location.state?.selectedItemId;

  return (
    <main id="order-page-content" style={{ padding: '3rem 0 6rem' }}>
      <div className="container">
        <div className="section-header">
          <span className="section-badge">Direct Ordering</span>
          <h1 className="section-title">Order From Navaratna's</h1>
          <p className="section-subtitle">
            Select your preferred royal vegetarian specialty, specify your address,
            and enjoy prompt hot delivery in tamper-proof eco packaging.
          </p>
        </div>

        <OrderForm preSelectedItemId={preSelectedItemId} />
      </div>
    </main>
  );
}

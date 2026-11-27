import React from 'react';
import { Link } from 'react-router-dom';

/**
 * NotFoundPage Component
 * Graceful 404 handler for nonexistent routes.
 */
export default function NotFoundPage() {
  return (
    <main className="container" style={{ textAlign: 'center', padding: '6rem 1.5rem' }}>
      <span className="section-badge">404 Error</span>
      <h1 className="section-title" style={{ marginTop: '1rem' }}>
        Recipe Not Found
      </h1>
      <p className="section-subtitle" style={{ maxWidth: '480px', margin: '0 auto 2.5rem' }}>
        We couldn't find the page you were looking for. The royal kitchens of Navaratna's are still serving delicious food!
      </p>
      <Link to="/" className="btn-primary">
        Return to Navaratna's Home ➔
      </Link>
    </main>
  );
}

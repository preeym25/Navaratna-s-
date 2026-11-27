import React, { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { useCart } from '../context/CartContext';
import ThemeToggle from './ThemeToggle';

/**
 * Navbar component for Navaratna's Restaurant.
 * Provides accessible navigation, brand emblem, active route styling,
 * cart toggle button with real-time item counter, and mobile responsiveness.
 */
export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const { totalItemCount, openCart } = useCart();

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen((prev) => !prev);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <header className="navbar-header" id="main-navigation">
      <div className="container navbar-container">
        {/* Brand Logo & Emblem */}
        <Link to="/" className="brand-logo" onClick={closeMobileMenu} aria-label="What's Fare Fair Home">
          <motion.div
            className="brand-emblem"
            whileHover={shouldReduceMotion ? {} : { rotate: 12, scale: 1.05 }}
            transition={{ type: 'spring', stiffness: 300 }}
          >
            W
          </motion.div>
          <div className="brand-name">
            What's Fare Fair
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav aria-label="Primary Navigation">
          <ul className="nav-links">
            <li>
              <NavLink
                to="/"
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
                end
              >
                Home
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/about"
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              >
                About Us
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/menu"
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              >
                Our Menu
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/hours"
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              >
                Working Hours
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/order"
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              >
                Order Online
              </NavLink>
            </li>
          </ul>
        </nav>

        {/* Right Action CTA, Cart Trigger & Theme Toggle */}
        <div className="nav-actions">
          {/* Theme Toggle Button */}
          <ThemeToggle />

          {/* Cart Trigger Button */}
          <button
            type="button"
            className="nav-cart-btn"
            onClick={openCart}
            aria-label={`View shopping cart with ${totalItemCount} items`}
            id="nav-cart-trigger"
          >
            <span className="nav-cart-icon" aria-hidden="true">🛒</span>
            <span className="nav-cart-text">Cart</span>
            {totalItemCount > 0 && (
              <span className="nav-cart-badge" id="nav-cart-count-badge">
                {totalItemCount}
              </span>
            )}
          </button>

          <Link to="/order" className="btn-primary" id="nav-order-cta">
            Checkout
          </Link>

          {/* Hamburger toggle for mobile devices */}
          <button
            type="button"
            className="mobile-menu-toggle"
            onClick={toggleMobileMenu}
            aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? '✕' : '☰'}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {isMobileMenuOpen && (
        <nav className="mobile-nav-menu open" aria-label="Mobile Navigation">
          <ul className="mobile-nav-links">
            <li>
              <NavLink to="/" className="mobile-nav-link" onClick={closeMobileMenu}>
                Home
              </NavLink>
            </li>
            <li>
              <NavLink to="/about" className="mobile-nav-link" onClick={closeMobileMenu}>
                About Us
              </NavLink>
            </li>
            <li>
              <NavLink to="/menu" className="mobile-nav-link" onClick={closeMobileMenu}>
                Our Menu
              </NavLink>
            </li>
            <li>
              <NavLink to="/hours" className="mobile-nav-link" onClick={closeMobileMenu}>
                Working Hours
              </NavLink>
            </li>
            <li>
              <NavLink to="/order" className="mobile-nav-link" onClick={closeMobileMenu}>
                Order Online
              </NavLink>
            </li>
            <li>
              <button
                type="button"
                className="mobile-nav-link mobile-cart-link"
                onClick={() => {
                  closeMobileMenu();
                  openCart();
                }}
              >
                🛒 Open Cart ({totalItemCount} items)
              </button>
            </li>
            <li style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '0.85rem', marginTop: '0.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.25rem 0' }}>
                <span style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                  Switch Theme
                </span>
                <ThemeToggle />
              </div>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}

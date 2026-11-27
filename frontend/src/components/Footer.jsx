import React from 'react';
import { Link } from 'react-router-dom';

/**
 * Footer component for Navaratna's Restaurant.
 * Contains brand mission, operating summary, contact details, and links.
 */
export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer-wrapper" id="page-footer">
      <div className="container">
        <div className="footer-grid">
          {/* Brand Column */}
          <div className="footer-col-brand">
            <h3>
              Navaratna's <span>Royal Dining</span>
            </h3>
            <p>
              Dedicated to celebrating India's rich culinary traditions through nine royal jewel flavors.
              Fresh local harvest, time-honored slow-cooked recipes, and warm royal hospitality.
            </p>
            <div className="footer-contact-info">
              <div>📍 45 Heritage Avenue, Connaught Place, New Delhi 110001</div>
              <div>📞 +91 98765 43210 / +91 11 2345 6789</div>
              <div>✉️ reservations@navaratnas.com</div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="footer-col-title">Navigation</h4>
            <ul className="footer-links-list">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/menu">Curated Menu</Link></li>
              <li><Link to="/hours">Working Hours</Link></li>
              <li><Link to="/order">Order Online</Link></li>
            </ul>
          </div>

          {/* Specialties */}
          <div>
            <h4 className="footer-col-title">Our Jewels</h4>
            <ul className="footer-links-list">
              <li><Link to="/menu">Navaratna Shahi Korma</Link></li>
              <li><Link to="/menu">Paneer Butter Masala</Link></li>
              <li><Link to="/menu">Subz Dum Biryani</Link></li>
              <li><Link to="/menu">Dal Makhani Heritage</Link></li>
              <li><Link to="/menu">Kesari Gulab Jamun</Link></li>
            </ul>
          </div>

          {/* Service Hours Summary */}
          <div>
            <h4 className="footer-col-title">Dining Timings</h4>
            <div className="footer-contact-info">
              <div><strong>Lunch Session:</strong><br />11:30 AM – 03:30 PM</div>
              <div><strong>Dinner Session:</strong><br />06:30 PM – 11:00 PM</div>
              <div><strong>Delivery Service:</strong><br />11:30 AM – 10:45 PM Daily</div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="footer-bottom">
          <p>© {currentYear} Navaratna's Restaurant. All rights reserved.</p>
          <p>Handcrafted vegetarian culinary excellence.</p>
        </div>
      </div>
    </footer>
  );
}

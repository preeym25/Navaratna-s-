import React, { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import { CartProvider } from './context/CartContext';
import { ThemeProvider } from './context/ThemeContext';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import MenuPage from './pages/MenuPage';
import HoursPage from './pages/HoursPage';
import OrderPage from './pages/OrderPage';
import NotFoundPage from './pages/NotFoundPage';
import './App.css';

/**
 * ScrollToTop helper component
 * Automatically resets scroll position when changing routes.
 */
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

/**
 * Root Application Component for Navaratna's.
 * Configures React Router routes, ThemeProvider, CartProvider, CartDrawer, and layout.
 */
export default function App() {
  return (
    <ThemeProvider>
      <CartProvider>
        <div className="app-container">
          <ScrollToTop />
          {/* Persistent Navigation */}
          <Navbar />

          {/* Global Slide-out Cart Drawer */}
          <CartDrawer />

          {/* Main Routed Content */}
          <div className="main-content">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/menu" element={<MenuPage />} />
              <Route path="/hours" element={<HoursPage />} />
              <Route path="/order" element={<OrderPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </div>

          {/* Persistent Footer */}
          <Footer />
        </div>
      </CartProvider>
    </ThemeProvider>
  );
}

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { useCart } from '../context/CartContext';

/**
 * MenuItemCard Component
 * Displays a single food item with name, description, price, image, veg badge,
 * an "Add to Cart" button, and an "Order Now" instant checkout button.
 *
 * @param {Object} props.item - Food item object
 * @param {Function} [props.onOrderClick] - Optional callback override
 */
export default function MenuItemCard({ item, onOrderClick }) {
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();
  const { cartItems, addToCart, openCart } = useCart();
  const [justAdded, setJustAdded] = useState(false);

  const itemId = item._id || item.id;

  // Check if item is already in cart
  const cartEntry = cartItems.find((ci) => (ci.item._id || ci.item.id) === itemId);
  const inCartQuantity = cartEntry ? cartEntry.quantity : 0;

  const handleAddToCart = (e) => {
    e.stopPropagation();
    addToCart(item, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  const handleOrderNow = (e) => {
    e.stopPropagation();
    if (onOrderClick) {
      onOrderClick(item);
    } else {
      // Add to cart if not present, then navigate to checkout order page
      if (inCartQuantity === 0) {
        addToCart(item, 1);
      }
      navigate('/order');
    }
  };

  return (
    <motion.article
      className="menu-card"
      id={`menu-item-${item.id}`}
      whileHover={shouldReduceMotion ? {} : { y: -6 }}
      transition={{ duration: 0.2 }}
    >
      {/* Food Photography & Badges */}
      <div className="menu-card-image-wrap">
        <img
          src={item.image}
          alt={item.name}
          className="menu-card-img"
          loading="lazy"
        />

        <div className="menu-card-badge-container">
          {item.isVeg && (
            <div className="badge-veg-symbol" title="100% Pure Vegetarian" aria-label="100% Pure Vegetarian" />
          )}
          {item.isChefSpecial && (
            <span className="badge-special">Chef's Jewel</span>
          )}
        </div>

        <div className="menu-card-price-tag">
          ₹{item.price}
        </div>
      </div>

      {/* Card Content Details */}
      <div className="menu-card-body">
        <div className="menu-card-meta">
          <span className="menu-card-category">{item.category}</span>
          <span className="menu-card-rating">
            ★ {item.rating || '4.8'}
          </span>
        </div>

        <h3 className="menu-card-title">{item.name}</h3>

        <p className="menu-card-description">{item.description}</p>

        <div className="menu-card-footer">
          <span className="menu-card-preptime">
            ⏱️ {item.prepTime || '15-20 mins'}
          </span>

          {inCartQuantity > 0 && (
            <span className="card-incart-badge" onClick={openCart} title="Click to view in cart">
              🛒 In Cart: {inCartQuantity}
            </span>
          )}
        </div>

        {/* Dual Actions: Add to Cart & Order Now */}
        <div className="menu-card-actions">
          <motion.button
            type="button"
            className={`btn-add-to-cart ${justAdded ? 'added' : ''}`}
            onClick={handleAddToCart}
            whileTap={shouldReduceMotion ? {} : { scale: 0.95 }}
            aria-label={`Add ${item.name} to cart`}
            id={`add-cart-btn-${item.id}`}
          >
            {justAdded ? 'Added ✓' : (inCartQuantity > 0 ? `+ Add More (${inCartQuantity})` : '+ Add to Cart')}
          </motion.button>

          <motion.button
            type="button"
            className="btn-order-now"
            onClick={handleOrderNow}
            whileTap={shouldReduceMotion ? {} : { scale: 0.95 }}
            aria-label={`Order ${item.name} now`}
            id={`order-btn-${item.id}`}
          >
            Order Now ➔
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
}

import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';

// Create Cart Context
const CartContext = createContext(null);

const STORAGE_KEY = 'navaratnas_temp_cart';

/**
 * CartProvider Component
 * Manages the global multi-item cart state, item quantities, price recalculations,
 * and temporary session persistence without replacing backend persistence.
 */
export function CartProvider({ children }) {
  // Initialize cart from sessionStorage (temporary session recovery only)
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore session storage errors
    }
    return [];
  });

  const [isCartOpen, setIsCartOpen] = useState(false);

  // Sync temporary session cart state
  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore quota or session storage errors
    }
  }, [cartItems]);

  /**
   * Add a dish to the cart.
   * If the item already exists, increase its quantity instead of creating a duplicate.
   * @param {Object} dish - Dish object containing id, name, price, image, etc.
   * @param {number} [quantityToAdd=1] - Quantity to add
   */
  const addToCart = (dish, quantityToAdd = 1) => {
    if (!dish) return;
    const normalizedDish = {
      ...dish,
      id: dish._id || dish.id
    };
    if (!normalizedDish.id) return;

    setCartItems((prevItems) => {
      const existingIndex = prevItems.findIndex(
        (ci) => (ci.item._id || ci.item.id) === normalizedDish.id
      );

      if (existingIndex > -1) {
        // Item already exists -> update quantity without duplicate entry
        const updated = [...prevItems];
        const newQty = updated[existingIndex].quantity + quantityToAdd;
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: Math.min(newQty, 50) // reasonable ceiling
        };
        return updated;
      } else {
        // New item -> add entry
        return [...prevItems, { item: normalizedDish, quantity: Math.max(1, quantityToAdd) }];
      }
    });
  };

  /**
   * Update quantity for a specific item.
   * Prevents quantity from falling below 1.
   * @param {string} dishId
   * @param {number} newQuantity
   */
  const updateQuantity = (dishId, newQuantity) => {
    if (newQuantity < 1) return; // Prevent falling below 1

    setCartItems((prevItems) =>
      prevItems.map((ci) => {
        const currentId = ci.item._id || ci.item.id;
        if (currentId === dishId) {
          return { ...ci, quantity: Math.min(newQuantity, 50) };
        }
        return ci;
      })
    );
  };

  /**
   * Explicitly remove an item from the cart.
   * @param {string} dishId
   */
  const removeFromCart = (dishId) => {
    setCartItems((prevItems) =>
      prevItems.filter((ci) => (ci.item._id || ci.item.id) !== dishId)
    );
  };

  /**
   * Clear all items from the cart.
   */
  const clearCart = () => {
    setCartItems([]);
  };

  const openCart = () => setIsCartOpen(true);
  const closeCart = () => setIsCartOpen(false);
  const toggleCart = () => setIsCartOpen((prev) => !prev);

  // Computed Cart Metrics
  const totalItemCount = useMemo(() => {
    return cartItems.reduce((acc, ci) => acc + ci.quantity, 0);
  }, [cartItems]);

  const subtotal = useMemo(() => {
    return cartItems.reduce((acc, ci) => acc + ci.item.price * ci.quantity, 0);
  }, [cartItems]);

  const taxAmount = useMemo(() => {
    // 5% standard restaurant GST
    return Math.round(subtotal * 0.05);
  }, [subtotal]);

  const deliveryFee = useMemo(() => {
    if (cartItems.length === 0) return 0;
    // Free delivery on orders above ₹499, otherwise nominal ₹40
    return subtotal >= 499 ? 0 : 40;
  }, [cartItems, subtotal]);

  const grandTotal = useMemo(() => {
    if (cartItems.length === 0) return 0;
    return subtotal + taxAmount + deliveryFee;
  }, [cartItems, subtotal, taxAmount, deliveryFee]);

  const value = {
    cartItems,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    isCartOpen,
    openCart,
    closeCart,
    toggleCart,
    totalItemCount,
    subtotal,
    taxAmount,
    deliveryFee,
    grandTotal
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

/**
 * Custom hook to consume CartContext
 */
export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}

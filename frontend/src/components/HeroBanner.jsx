import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';

/**
 * HeroBanner component for Navaratna's Restaurant.
 * Showcases a large food/vegetable banner, description, call to actions,
 * and key restaurant highlights with accessible motion animations.
 */
export default function HeroBanner() {
  const shouldReduceMotion = useReducedMotion();

  // Animation variants
  const containerVariants = {
    hidden: { opacity: shouldReduceMotion ? 1 : 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: shouldReduceMotion ? 0 : 0.15,
        delayChildren: shouldReduceMotion ? 0 : 0.1
      }
    }
  };

  const itemVariants = {
    hidden: {
      opacity: shouldReduceMotion ? 1 : 0,
      y: shouldReduceMotion ? 0 : 25
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        ease: 'easeOut'
      }
    }
  };

  return (
    <section className="hero-section" aria-labelledby="hero-main-title">
      <div className="container">
        <motion.div
          className="hero-grid"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Left Hero Content */}
          <div className="hero-content">
            <motion.div variants={itemVariants}>
              <span className="hero-tag">
                👑 Royal Vegetarian Heritage
              </span>
            </motion.div>

            <motion.h1 id="hero-main-title" className="hero-title" variants={itemVariants}>
              Experience the Nine Royal Flavors of <span className="highlight">Navaratna's</span>
            </motion.h1>

            <motion.p className="hero-description" variants={itemVariants}>
              Welcome to <strong>Navaratna's</strong>, where ancient royal recipes meet farm-fresh organic vegetables,
              slow-cooked gravies, and aromatic saffron spices. Savor authentic culinary mastery crafted with utmost purity and passion.
            </motion.p>

            <motion.div className="hero-cta-group" variants={itemVariants}>
              <Link to="/menu" className="btn-primary" id="hero-explore-menu-btn">
                Explore Royal Menu 🍽️
              </Link>
              <Link to="/order" className="btn-secondary" id="hero-order-online-btn">
                Order Online Now 🛵
              </Link>
            </motion.div>

            {/* Quick Highlights */}
            <motion.div className="hero-features" variants={itemVariants}>
              <div className="hero-feature-item">
                <span className="hero-feature-icon" aria-hidden="true">🌱</span>
                <span className="hero-feature-text">100% Farm-Fresh Vegetables</span>
              </div>
              <div className="hero-feature-item">
                <span className="hero-feature-icon" aria-hidden="true">🔥</span>
                <span className="hero-feature-text">Traditional Dum &amp; Tandoor</span>
              </div>
              <div className="hero-feature-item">
                <span className="hero-feature-icon" aria-hidden="true">⭐</span>
                <span className="hero-feature-text">Authentic Shahi Recipes</span>
              </div>
            </motion.div>
          </div>

          {/* Right Hero Visual Banner */}
          <motion.div
            className="hero-visual"
            variants={itemVariants}
          >
            <div className="hero-image-wrapper">
              <img
                src="https://images.unsplash.com/photo-1543339308-43e59d6b73a6?auto=format&fit=crop&w=1200&q=80"
                alt="Navaratna's farm-fresh vegetable selection and royal feast spread"
                className="hero-image"
                loading="eager"
              />
            </div>

            {/* Floating Quality Badge */}
            <motion.div
              className="hero-floating-card"
              initial={shouldReduceMotion ? {} : { y: 20, opacity: 0 }}
              animate={shouldReduceMotion ? {} : { y: 0, opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.4 }}
            >
              <div className="hero-floating-badge" aria-hidden="true">
                ✨
              </div>
              <div className="hero-floating-info">
                <h4>Navaratna's Quality Promise</h4>
                <p>Pure Cow Ghee &amp; Hand-crushed Spices</p>
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

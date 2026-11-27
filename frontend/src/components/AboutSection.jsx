import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';

/**
 * AboutSection component for Navaratna's Restaurant.
 * Highlights the culinary heritage, farm-fresh sourcing, and royal inspiration behind the name.
 */
export default function AboutSection({ showCta = true }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="about-section" id="about-us-section" aria-labelledby="about-heading">
      <div className="container">
        <div className="about-grid">
          {/* Left Imagery Composition */}
          <motion.div
            className="about-images-composition"
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6 }}
          >
            <img
              src="https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=900&q=80"
              alt="Navaratna's Master Chefs preparing signature dishes"
              className="about-main-img"
              loading="lazy"
            />
            <div className="about-experience-card">
              <div className="about-experience-num">25+</div>
              <div className="about-experience-txt">Years of Royal Craft</div>
            </div>
          </motion.div>

          {/* Right Text Content */}
          <motion.div
            className="about-content"
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6 }}
          >
            <span className="section-badge">Our Heritage</span>
            <h2 id="about-heading">The Sacred Nine Jewels of Navaratna's</h2>
            <p className="about-paragraph">
              In ancient Sanskrit, <strong>Navaratna</strong> signifies the nine precious gemstones of celestial balance.
              At <strong>Navaratna's</strong>, we translate this timeless philosophy to the dining table through nine core culinary pillars:
              earthy vegetables, aromatic saffron, whole spices, churned churned desi butter, artisanal cottage cheese,
              mountain herbs, hand-pounded grain, sun-dried nuts, and pristine cooking oils.
            </p>
            <p className="about-paragraph">
              Every dish is freshly prepared from scratch without preservatives or artificial coloring.
              Our farmers deliver crisp bell peppers, sweet carrots, baby corn, green peas, and fresh fenugreek daily at dawn,
              ensuring every meal tastes lively, wholesome, and memorable.
            </p>

            {/* Core Values Grid */}
            <div className="about-highlights-grid">
              <div className="about-highlight-box">
                <div className="about-highlight-title">
                  <span>🥕</span> Direct Farm Sourcing
                </div>
                <div className="about-highlight-desc">
                  Selected directly from local organic agriculture cooperatives every morning.
                </div>
              </div>

              <div className="about-highlight-box">
                <div className="about-highlight-title">
                  <span>🍲</span> Slow Hand-Dum Cooking
                </div>
                <div className="about-highlight-desc">
                  Slowly simmered in sealed copper handis over woodfire embers for deep flavors.
                </div>
              </div>

              <div className="about-highlight-box">
                <div className="about-highlight-title">
                  <span>✨</span> Uncompromising Purity
                </div>
                <div className="about-highlight-desc">
                  100% pure vegetarian kitchen with strict food hygiene and safety standards.
                </div>
              </div>

              <div className="about-highlight-box">
                <div className="about-highlight-title">
                  <span>🌿</span> Ancient Ayurvedic Balance
                </div>
                <div className="about-highlight-desc">
                  Spices balanced to aid digestion, promote wellness, and energize the senses.
                </div>
              </div>
            </div>

            {showCta && (
              <div style={{ marginTop: '2rem' }}>
                <Link to="/about" className="btn-secondary" id="about-read-more-btn">
                  Read Our Full Story →
                </Link>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}

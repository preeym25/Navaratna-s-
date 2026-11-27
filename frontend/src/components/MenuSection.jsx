import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import MenuItemCard from './MenuItemCard';
import { fetchMenu } from '../services/api';
import { SAMPLE_MENU, MENU_CATEGORIES } from '../data/sampleMenu';

/**
 * MenuSection Component
 * Displays the restaurant's menu with category filtering, search input,
 * dynamic fetching from MongoDB backend, staggered card animations, and responsive card grid.
 *
 * @param {Object} props
 * @param {number} [props.limit] - Optional limit on the number of displayed items
 * @param {boolean} [props.showFilter] - Whether to show category filter pills
 * @param {boolean} [props.showViewAllCta] - Whether to show a 'View Full Menu' button
 * @param {Array} [props.items] - Optional custom items override
 */
export default function MenuSection({
  limit,
  showFilter = true,
  showViewAllCta = false,
  items: propItems
}) {
  const [menuItems, setMenuItems] = useState(propItems || []);
  const [isLoading, setIsLoading] = useState(!propItems);
  const [fetchError, setFetchError] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('All Dishes');
  const [searchQuery, setSearchQuery] = useState('');
  const shouldReduceMotion = useReducedMotion();

  // Load menu items from backend if not passed as props
  useEffect(() => {
    if (propItems) {
      setMenuItems(propItems);
      setIsLoading(false);
      return;
    }

    let isMounted = true;
    const loadDishes = async () => {
      try {
        setIsLoading(true);
        setFetchError(null);
        const dishes = await fetchMenu();
        if (isMounted) {
          if (dishes && dishes.length > 0) {
            setMenuItems(dishes);
          } else {
            // Fallback if DB is empty
            setMenuItems(SAMPLE_MENU);
          }
        }
      } catch (err) {
        console.warn('[MenuSection] Backend fetch failed, falling back to local dataset:', err.message);
        if (isMounted) {
          setFetchError('Connected in offline mode — displaying curated royal menu.');
          setMenuItems(SAMPLE_MENU);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadDishes();
    return () => {
      isMounted = false;
    };
  }, [propItems]);

  // Filter items based on active category and search term
  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      const matchesCategory =
        selectedCategory === 'All Dishes' || item.category === selectedCategory;
      const matchesSearch =
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [menuItems, selectedCategory, searchQuery]);

  const displayedItems = limit ? filteredItems.slice(0, limit) : filteredItems;

  const containerVariants = {
    hidden: { opacity: shouldReduceMotion ? 1 : 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: shouldReduceMotion ? 0 : 0.08
      }
    }
  };

  const itemVariants = {
    hidden: {
      opacity: shouldReduceMotion ? 1 : 0,
      y: shouldReduceMotion ? 0 : 20
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.4 }
    }
  };

  return (
    <section className="menu-section" id="navaratnas-menu" aria-labelledby="menu-heading">
      <div className="container">
        {/* Section Header */}
        <div className="section-header">
          <span className="section-badge">Handcrafted Royal Cuisine</span>
          <h2 id="menu-heading" className="section-title">
            Navaratna's Curated Menu
          </h2>
          <p className="section-subtitle">
            Explore our signature nine-jewel recipes, slow-cooked gravies, hand-rolled breads,
            and fragrant dum biryanis prepared with fresh organic vegetables.
          </p>
        </div>

        {/* Offline Notification / Fetch Error Note */}
        {fetchError && (
          <div style={{
            background: 'var(--accent-subtle)',
            color: 'var(--accent-primary)',
            padding: '0.65rem 1.25rem',
            borderRadius: 'var(--radius-pill)',
            textAlign: 'center',
            fontSize: '0.85rem',
            fontWeight: 600,
            maxWidth: '520px',
            margin: '0 auto 2rem'
          }}>
            ℹ️ {fetchError}
          </div>
        )}

        {/* Category Filters */}
        {showFilter && (
          <div className="menu-filter-bar" role="tablist" aria-label="Menu category filters">
            {MENU_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={selectedCategory === category}
                className={`category-pill ${selectedCategory === category ? 'active' : ''}`}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
        )}

        {/* Loading Spinner / Skeleton */}
        {isLoading ? (
          <div style={{ textAlign: 'center', padding: '4rem 1rem' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }} aria-hidden="true">🍲</div>
            <p style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
              Loading royal dishes from Navaratna's kitchen database...
            </p>
          </div>
        ) : displayedItems.length > 0 ? (
          /* Cards Grid with Framer Motion staggered animations */
          <motion.div
            className="menu-cards-grid"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            key={`${selectedCategory}-${searchQuery}`}
          >
            {displayedItems.map((item) => (
              <motion.div key={item._id || item.id} variants={itemVariants}>
                <MenuItemCard item={item} />
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)' }}>
            <p style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>No dishes match the selected filter.</p>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => { setSelectedCategory('All Dishes'); setSearchQuery(''); }}
            >
              Reset Filters
            </button>
          </div>
        )}

        {/* View Full Menu CTA for Landing Page */}
        {showViewAllCta && (
          <div style={{ textAlign: 'center', marginTop: '3.5rem' }}>
            <Link to="/menu" className="btn-primary" id="view-full-menu-btn">
              Explore All Dishes in Navaratna's Menu ({menuItems.length}) ➔
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

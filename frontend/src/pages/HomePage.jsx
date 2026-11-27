import React from 'react';
import HeroBanner from '../components/HeroBanner';
import AboutSection from '../components/AboutSection';
import MenuSection from '../components/MenuSection';
import WorkingHours from '../components/WorkingHours';

/**
 * HomePage Component
 * Restaurant landing page featuring:
 * 1. Large food / vegetable banner & short description (HeroBanner)
 * 2. About Us section
 * 3. Menu section showcasing at least six items with Order Now buttons
 * 4. Separate Working Hours component
 */
export default function HomePage() {
  return (
    <main id="main-content">
      {/* 1. Large Food / Vegetable Hero Banner */}
      <HeroBanner />

      {/* 2. About Us Section */}
      <AboutSection showCta={true} />

      {/* 3. Menu Section with at least 6 food items & Order Now buttons */}
      <MenuSection limit={6} showFilter={true} showViewAllCta={true} />

      {/* 4. Separate Working Hours Component */}
      <section className="container" style={{ padding: '2rem 1.5rem 5.5rem' }}>
        <WorkingHours customTitle="Navaratna's Daily Dining &amp; Delivery Hours" />
      </section>
    </main>
  );
}

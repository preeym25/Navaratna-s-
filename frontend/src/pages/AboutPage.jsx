import React from 'react';
import AboutSection from '../components/AboutSection';
import WorkingHours from '../components/WorkingHours';

/**
 * AboutPage Component
 * Full culinary story, farm sourcing philosophy, and dining hours.
 */
export default function AboutPage() {
  return (
    <main id="about-page-content" style={{ padding: '3rem 0 5rem' }}>
      <div className="container" style={{ marginBottom: '2rem' }}>
        <div className="section-header">
          <span className="section-badge">Behind The Kitchen</span>
          <h1 className="section-title">The Navaratna's Journey</h1>
          <p className="section-subtitle">
            A tribute to the rich heritage of Indian royal banquets, artisanal spice alchemy,
            and sustainable farm-to-table vegetarian gastronomy.
          </p>
        </div>
      </div>

      <AboutSection showCta={false} />

      <div className="container" style={{ marginTop: '4rem' }}>
        <WorkingHours customTitle="Visit Navaratna's For An Unforgettable Dining Experience" />
      </div>
    </main>
  );
}

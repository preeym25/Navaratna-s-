import React from 'react';
import WorkingHours from '../components/WorkingHours';

/**
 * HoursPage Component
 * Dedicated page for restaurant operational hours and table reservations.
 */
export default function HoursPage() {
  return (
    <main id="hours-page-content" style={{ padding: '4rem 0 6rem' }}>
      <div className="container">
        <div className="section-header">
          <span className="section-badge">Visit &amp; Dine</span>
          <h1 className="section-title">Navaratna's Timings &amp; Schedules</h1>
          <p className="section-subtitle">
            Join us for lunch, dinner or order fresh hot delicacies straight to your location.
          </p>
        </div>

        <WorkingHours customTitle="Weekly Operational Schedule" />
      </div>
    </main>
  );
}

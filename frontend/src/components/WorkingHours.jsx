import React, { useState, useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/**
 * WorkingHours Component
 * Standalone component displaying restaurant operational hours,
 * lunch and dinner sessions, and live open/closed status.
 *
 * @param {Object} props
 * @param {string} [props.customTitle] - Optional title override
 */
export default function WorkingHours({ customTitle = "Navaratna's Operational Hours" }) {
  const shouldReduceMotion = useReducedMotion();
  const [isOpenNow, setIsOpenNow] = useState(true);
  const [currentTimeString, setCurrentTimeString] = useState('');

  // Check current operational status based on time
  useEffect(() => {
    const updateTimeStatus = () => {
      const now = new Date();
      const hours = now.getHours();
      const minutes = now.getMinutes();
      const currentDec = hours + minutes / 60;

      // Formatted local time string
      setCurrentTimeString(
        now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      );

      // Lunch: 11:30 AM (11.5) to 3:30 PM (15.5)
      // Dinner: 6:30 PM (18.5) to 11:00 PM (23.0)
      const isLunch = currentDec >= 11.5 && currentDec <= 15.5;
      const isDinner = currentDec >= 18.5 && currentDec <= 23.0;

      setIsOpenNow(isLunch || isDinner);
    };

    updateTimeStatus();
    const interval = setInterval(updateTimeStatus, 60000); // Check every minute
    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div
      className="working-hours-wrapper"
      id="working-hours-component"
      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5 }}
      aria-labelledby="working-hours-title"
    >
      <div className="hours-header">
        <div className="hours-header-title">
          <div className="hours-icon-badge" aria-hidden="true">
            🕒
          </div>
          <div>
            <h3 id="working-hours-title">{customTitle}</h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              Current Local Time: <strong>{currentTimeString || '12:00 PM'}</strong>
            </p>
          </div>
        </div>

        {/* Live Operational Badge with conditional rendering */}
        <div
          className="hours-status-pill"
          style={{
            backgroundColor: isOpenNow ? 'var(--status-veg-bg)' : '#FFF3E0',
            color: isOpenNow ? 'var(--status-veg)' : 'var(--accent-primary)'
          }}
        >
          {isOpenNow ? 'Open Now for Dining & Orders' : 'Currently Resting — Next Session Soon'}
        </div>
      </div>

      {/* Weekday & Weekend Hours Grid */}
      <div className="hours-grid">
        {/* Monday to Friday */}
        <div className="hours-slot-card">
          <div className="hours-slot-days">
            <span>Monday – Friday</span>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Weekdays</span>
          </div>
          <div className="hours-slot-times">
            <div className="hours-session">
              <span className="hours-session-name">Royal Lunch:</span>
              <span className="hours-session-time">11:30 AM – 03:30 PM</span>
            </div>
            <div className="hours-session">
              <span className="hours-session-name">Grand Dinner:</span>
              <span className="hours-session-time">06:30 PM – 11:00 PM</span>
            </div>
          </div>
        </div>

        {/* Saturday & Sunday */}
        <div className="hours-slot-card">
          <div className="hours-slot-days">
            <span>Saturday – Sunday</span>
            <span style={{ fontSize: '0.8rem', color: 'var(--accent-primary)', fontWeight: 700 }}>Weekend Special</span>
          </div>
          <div className="hours-slot-times">
            <div className="hours-session">
              <span className="hours-session-name">Continuous Dining:</span>
              <span className="hours-session-time">11:30 AM – 11:30 PM</span>
            </div>
            <div className="hours-session">
              <span className="hours-session-name">High-Tea / Chaat:</span>
              <span className="hours-session-time">04:00 PM – 06:30 PM</span>
            </div>
          </div>
        </div>

        {/* Delivery & Takeaway Services */}
        <div className="hours-slot-card">
          <div className="hours-slot-days">
            <span>Home Delivery &amp; Takeaway</span>
            <span style={{ fontSize: '0.8rem', color: 'var(--status-veg)' }}>Daily</span>
          </div>
          <div className="hours-slot-times">
            <div className="hours-session">
              <span className="hours-session-name">Orders Open:</span>
              <span className="hours-session-time">11:30 AM – 10:45 PM</span>
            </div>
            <div className="hours-session">
              <span className="hours-session-name">Average Delivery:</span>
              <span className="hours-session-time">30 – 40 mins</span>
            </div>
          </div>
        </div>
      </div>

      {/* Special Note */}
      <div className="hours-footer-note">
        <span>ℹ️</span>
        <div>
          <strong>Table Reservations &amp; Private Feasts:</strong> Please call at least 2 hours in advance during weekend dinner rush hours.
        </div>
      </div>
    </motion.div>
  );
}

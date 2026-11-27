import React from 'react';
import MenuSection from '../components/MenuSection';

/**
 * MenuPage Component
 * Full interactive menu showcase with category filters and search.
 */
export default function MenuPage() {
  return (
    <main id="menu-page-content" style={{ padding: '2rem 0 5rem' }}>
      <MenuSection showFilter={true} showViewAllCta={false} />
    </main>
  );
}

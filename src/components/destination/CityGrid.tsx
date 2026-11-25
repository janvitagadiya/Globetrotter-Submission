import React from 'react';
import type { City } from '../../types';
import { CityCard } from './CityCard';

interface CityGridProps {
  cities: City[];
  loading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  onClearFilters?: () => void;
}

export const CityGrid: React.FC<CityGridProps> = ({
  cities,
  loading = false,
  emptyTitle = 'No destinations found',
  emptyDescription = 'Try adjusting your search criteria or clear your current filters.',
  onClearFilters
}) => {
  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '5rem 0', color: 'var(--text-muted)' }}>
        <div
          style={{
            display: 'inline-block',
            width: 32,
            height: 32,
            border: '3px solid var(--accent-primary)',
            borderTopColor: 'transparent',
            borderRadius: '50%',
            animation: 'spin 0.8s linear infinite',
            marginBottom: '1rem'
          }}
        />
        <p className="text-sm">Loading curated destinations...</p>
      </div>
    );
  }

  if (cities.length === 0) {
    return (
      <div
        className="card"
        style={{
          textAlign: 'center',
          padding: '4rem 2rem',
          maxWidth: '520px',
          margin: '2rem auto'
        }}
      >
        <h3 className="editorial-title-card" style={{ marginBottom: '0.5rem' }}>
          {emptyTitle}
        </h3>
        <p className="text-sm text-secondary" style={{ marginBottom: '1.5rem' }}>
          {emptyDescription}
        </p>
        {onClearFilters && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onClearFilters}
          >
            Reset Filters
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="grid-cities">
      {cities.map((city) => (
        <CityCard key={city.id} city={city} />
      ))}
    </div>
  );
};

import React from 'react';
import { Search, X } from 'lucide-react';
import type { ActivityCategory } from '../../types';

interface ActivityFilterBarProps {
  categories: { label: string; value: ActivityCategory | 'all' }[];
  selectedCategory: ActivityCategory | 'all';
  onSelectCategory: (cat: ActivityCategory | 'all') => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  totalActivities: number;
}

export const ActivityFilterBar: React.FC<ActivityFilterBarProps> = ({
  categories,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  totalActivities
}) => {
  return (
    <div style={{ marginBottom: '2rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Search Input and Counter */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem'
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            backgroundColor: 'var(--bg-secondary)',
            borderRadius: 'var(--radius-md)',
            padding: '0.5rem 0.85rem',
            gap: '0.5rem',
            width: '100%',
            maxWidth: '360px',
            border: '1px solid var(--border-light)'
          }}
        >
          <Search size={16} color="var(--text-muted)" />
          <input
            type="text"
            placeholder="Search activities (e.g. tour, museum, cruise)..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            style={{
              flex: 1,
              border: 'none',
              background: 'transparent',
              fontSize: '0.85rem',
              color: 'var(--text-primary)'
            }}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              style={{ color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
            >
              <X size={14} />
            </button>
          )}
        </div>

        <span className="text-xs text-secondary font-medium">
          Showing {totalActivities} {totalActivities === 1 ? 'activity' : 'activities'}
        </span>
      </div>

      {/* Category Pills */}
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        {categories.map((cat) => {
          const isActive = selectedCategory === cat.value;
          return (
            <button
              key={cat.value}
              type="button"
              onClick={() => onSelectCategory(cat.value)}
              style={{
                padding: '0.4rem 0.85rem',
                borderRadius: 'var(--radius-full)',
                fontSize: '0.8125rem',
                fontWeight: isActive ? 700 : 500,
                backgroundColor: isActive ? 'var(--bg-dark)' : 'var(--bg-secondary)',
                color: isActive ? 'var(--text-inverted)' : 'var(--text-secondary)',
                border: '1px solid var(--border-light)',
                cursor: 'pointer',
                transition: 'all var(--transition-fast)'
              }}
            >
              {cat.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};

import React from 'react';
import { Search, X, ArrowUpDown } from 'lucide-react';
import type { Continent, CostLevel } from '../../types';

export interface FilterState {
  searchQuery: string;
  continent: Continent | 'all';
  costLevel: CostLevel | 'all';
  sortBy: 'popularity' | 'costAsc' | 'costDesc' | 'name';
}

interface DestinationFiltersProps {
  filters: FilterState;
  onChange: (updated: Partial<FilterState>) => void;
  onReset: () => void;
  totalResults: number;
}

export const DestinationFilters: React.FC<DestinationFiltersProps> = ({
  filters,
  onChange,
  onReset,
  totalResults
}) => {
  const continents: { label: string; value: Continent | 'all' }[] = [
    { label: 'All Regions', value: 'all' },
    { label: 'Europe', value: 'Europe' },
    { label: 'Asia', value: 'Asia' },
    { label: 'Americas', value: 'Americas' },
    { label: 'Africa', value: 'Africa' },
    { label: 'Oceania', value: 'Oceania' }
  ];

  const costLevels: { label: string; value: CostLevel | 'all' }[] = [
    { label: 'All Budgets', value: 'all' },
    { label: '$ Budget', value: 'budget' },
    { label: '$$ Moderate', value: 'moderate' },
    { label: '$$$ Luxury', value: 'luxury' }
  ];

  const sortOptions = [
    { label: 'Most Popular', value: 'popularity' },
    { label: 'Budget: Low to High', value: 'costAsc' },
    { label: 'Budget: High to Low', value: 'costDesc' },
    { label: 'Name (A–Z)', value: 'name' }
  ];

  const hasActiveFilters =
    filters.searchQuery.trim() !== '' ||
    filters.continent !== 'all' ||
    filters.costLevel !== 'all' ||
    filters.sortBy !== 'popularity';

  return (
    <div
      style={{
        backgroundColor: 'var(--bg-surface)',
        border: '1px solid var(--border-light)',
        borderRadius: 'var(--radius-lg)',
        padding: '1.25rem',
        marginBottom: '2rem',
        boxShadow: 'var(--shadow-xs)',
        display: 'flex',
        flexDirection: 'column',
        gap: '1.25rem'
      }}
    >
      {/* Search Input Field with Instant Clear */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          backgroundColor: 'var(--bg-secondary)',
          borderRadius: 'var(--radius-md)',
          padding: '0.65rem 1rem',
          gap: '0.75rem',
          border: '1px solid var(--border-light)'
        }}
      >
        <Search size={18} color="var(--text-muted)" style={{ flexShrink: 0 }} />
        <input
          type="text"
          placeholder="Search by destination name, country, or highlight keywords (e.g. Paris, temples, Colosseum)..."
          value={filters.searchQuery}
          onChange={(e) => onChange({ searchQuery: e.target.value })}
          style={{
            flex: 1,
            border: 'none',
            background: 'transparent',
            fontSize: '0.925rem',
            color: 'var(--text-primary)'
          }}
        />
        {filters.searchQuery && (
          <button
            type="button"
            onClick={() => onChange({ searchQuery: '' })}
            style={{
              color: 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              cursor: 'pointer'
            }}
            title="Clear search"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* Filter Row (Continents + Budget + Sort) */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem'
        }}
      >
        {/* Region Pills */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
          <span className="text-xs font-semibold text-secondary" style={{ marginRight: '0.35rem' }}>
            Region:
          </span>
          {continents.map((item) => {
            const isActive = filters.continent === item.value;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => onChange({ continent: item.value })}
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
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Secondary Filters (Cost Level + Sorting) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          {/* Cost Level Dropdown */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <span className="text-xs font-semibold text-secondary">Budget:</span>
            <select
              value={filters.costLevel}
              onChange={(e) => onChange({ costLevel: e.target.value as CostLevel | 'all' })}
              style={{
                padding: '0.4rem 0.75rem',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--bg-secondary)',
                border: '1px solid var(--border-light)',
                fontSize: '0.8125rem',
                fontWeight: 600,
                cursor: 'pointer',
                color: 'var(--text-primary)'
              }}
            >
              {costLevels.map((lvl) => (
                <option key={lvl.value} value={lvl.value}>
                  {lvl.label}
                </option>
              ))}
            </select>
          </div>

          {/* Sort By Dropdown */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <ArrowUpDown size={13} color="var(--text-muted)" />
            <select
              value={filters.sortBy}
              onChange={(e) => onChange({ sortBy: e.target.value as any })}
              style={{
                padding: '0.4rem 0.75rem',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--bg-secondary)',
                border: '1px solid var(--border-light)',
                fontSize: '0.8125rem',
                fontWeight: 600,
                cursor: 'pointer',
                color: 'var(--text-primary)'
              }}
            >
              {sortOptions.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          {/* Reset Action */}
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onReset}
              style={{
                fontSize: '0.8125rem',
                color: 'var(--accent-primary)',
                fontWeight: 600,
                textDecoration: 'underline',
                cursor: 'pointer',
                marginLeft: '0.25rem'
              }}
            >
              Reset all
            </button>
          )}
        </div>
      </div>

      {/* Status Bar */}
      <div
        style={{
          fontSize: '0.8125rem',
          color: 'var(--text-secondary)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderTop: '1px solid var(--border-light)',
          paddingTop: '0.75rem'
        }}
      >
        <span>
          Showing <strong>{totalResults}</strong> {totalResults === 1 ? 'curated destination' : 'curated destinations'}
        </span>
      </div>
    </div>
  );
};

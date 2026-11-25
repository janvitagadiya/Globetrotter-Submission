import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { DestinationFilters, type FilterState } from '../components/destination/DestinationFilters';
import { CityGrid } from '../components/destination/CityGrid';
import { cityService } from '../services';
import type { City, Continent, CostLevel } from '../types';

export const ExplorePage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [cities, setCities] = useState<City[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const queryParam = searchParams.get('q') || '';
  const continentParam = (searchParams.get('continent') as Continent) || 'all';
  const costParam = (searchParams.get('costLevel') as CostLevel) || 'all';
  const sortParam = (searchParams.get('sortBy') as any) || 'popularity';

  const [filters, setFilters] = useState<FilterState>({
    searchQuery: queryParam,
    continent: continentParam,
    costLevel: costParam,
    sortBy: sortParam
  });

  // Keep local state in sync when URL changes
  useEffect(() => {
    setFilters({
      searchQuery: queryParam,
      continent: continentParam,
      costLevel: costParam,
      sortBy: sortParam
    });
  }, [queryParam, continentParam, costParam, sortParam]);

  // Debounce search query so dynamic API geocoding search is smooth and responsive
  const [debouncedQuery, setDebouncedQuery] = useState(filters.searchQuery);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(filters.searchQuery);
    }, 280);
    return () => clearTimeout(timer);
  }, [filters.searchQuery]);

  // Fetch filtered cities via cityService
  useEffect(() => {
    setLoading(true);
    cityService
      .getCities({
        searchQuery: debouncedQuery,
        continent: filters.continent !== 'all' ? filters.continent : undefined,
        costLevel: filters.costLevel !== 'all' ? filters.costLevel : undefined,
        sortBy: filters.sortBy
      })
      .then((res) => {
        setCities(res);
        setLoading(false);
      })
      .catch((err) => {
        console.warn('Failed to load destinations:', err);
        setLoading(false);
      });
  }, [debouncedQuery, filters.continent, filters.costLevel, filters.sortBy]);

  const handleFilterChange = (updated: Partial<FilterState>) => {
    const next = { ...filters, ...updated };
    setFilters(next);

    const params: Record<string, string> = {};
    if (next.searchQuery.trim()) params.q = next.searchQuery.trim();
    if (next.continent !== 'all') params.continent = next.continent;
    if (next.costLevel !== 'all') params.costLevel = next.costLevel;
    if (next.sortBy !== 'popularity') params.sortBy = next.sortBy;

    setSearchParams(params);
  };

  const handleResetFilters = () => {
    const resetState: FilterState = {
      searchQuery: '',
      continent: 'all',
      costLevel: 'all',
      sortBy: 'popularity'
    };
    setFilters(resetState);
    setSearchParams({});
  };

  return (
    <div style={{ padding: '3rem 0 6rem 0' }}>
      <div className="container">
        {/* Page Title Header */}
        <div style={{ marginBottom: '2.5rem' }}>
          <span className="eyebrow" style={{ marginBottom: '0.5rem' }}>
            Destination Explorer
          </span>
          <h1 className="editorial-title-page">Discover World Destinations</h1>
          <p className="lead-text" style={{ maxWidth: '680px', marginTop: '0.5rem' }}>
            Explore hand-picked destinations across Europe, Asia, the Americas, and Africa with authentic highlights, seasonal guidance, and estimated budgets.
          </p>
        </div>

        {/* Filter Controls Toolbar */}
        <DestinationFilters
          filters={filters}
          onChange={handleFilterChange}
          onReset={handleResetFilters}
          totalResults={cities.length}
        />

        {/* Responsive Photo-First Destination Grid */}
        <CityGrid
          cities={cities}
          loading={loading}
          emptyTitle="No matching destinations found"
          emptyDescription={`We couldn't find any destinations matching "${filters.searchQuery || filters.continent}". Try resetting your filters to explore all locations.`}
          onClearFilters={handleResetFilters}
        />
      </div>
    </div>
  );
};

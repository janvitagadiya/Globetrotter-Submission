import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Trash2,
  ChevronUp,
  ChevronDown,
  Plus,
  ArrowRight,
  Clock,
  Search,
  X,
  Check
} from 'lucide-react';
import type { Trip, TripCity, City } from '../../types';
import { Button } from '../common/Button';
import { CITIES_DATA } from '../../data/citiesData';
import { cityService } from '../../services';
import { Modal } from '../common/Modal';
import { synchronizeTripRoute, getCityStayDurationDays } from '../../utils/routeUtils';

interface CityRouteManagerProps {
  trip: Trip;
  onUpdateTrip: (updatedTrip: Trip) => Promise<Trip>;
}

export const CityRouteManager: React.FC<CityRouteManagerProps> = ({
  trip,
  onUpdateTrip
}) => {
  const [addCityModalOpen, setAddCityModalOpen] = useState(false);
  const [selectedCity, setSelectedCity] = useState<City>(CITIES_DATA[0]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<City[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [stayDays, setStayDays] = useState<number>(3);
  const [loading, setLoading] = useState(false);

  // Dynamic destination search with autocomplete
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    const timer = setTimeout(() => {
      cityService.searchCities(searchQuery.trim()).then((results) => {
        setSearchResults(results);
        setIsSearching(false);
      });
    }, 250);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Move city up or down in sequence with guaranteed chronological date realignment
  const handleMoveCity = async (index: number, direction: 'up' | 'down') => {
    const newCities = [...trip.cities];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newCities.length) return;

    const temp = newCities[index];
    newCities[index] = newCities[targetIndex];
    newCities[targetIndex] = temp;

    // Resynchronize dates and itinerary days chronologically
    const synced = synchronizeTripRoute(newCities, trip.startDate, trip.itineraryDays, trip.id);
    await onUpdateTrip({
      ...trip,
      cities: synced.cities,
      itineraryDays: synced.itineraryDays,
      startDate: synced.startDate,
      endDate: synced.endDate,
      updatedAt: new Date().toISOString()
    });
  };

  // Remove city from trip
  const handleRemoveCity = async (cityId: string, cityName: string) => {
    if (trip.cities.length <= 1) {
      alert('A trip must have at least one destination.');
      return;
    }

    if (confirm(`Are you sure you want to remove ${cityName} from this itinerary?`)) {
      const remainingCities = trip.cities.filter((c) => c.cityId !== cityId);

      // Resynchronize remaining cities and itinerary days
      const synced = synchronizeTripRoute(remainingCities, trip.startDate, trip.itineraryDays, trip.id);
      await onUpdateTrip({
        ...trip,
        cities: synced.cities,
        itineraryDays: synced.itineraryDays,
        startDate: synced.startDate,
        endDate: synced.endDate,
        updatedAt: new Date().toISOString()
      });
    }
  };

  // Add new city to trip
  const handleAddCitySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cityToAdd = selectedCity;
    if (!cityToAdd) return;

    setLoading(true);
    try {
      const duration = Math.max(1, stayDays);

      const candidateTripCity: TripCity = {
        id: `tc-${Date.now()}`,
        cityId: cityToAdd.id,
        cityName: cityToAdd.name,
        country: cityToAdd.country,
        image: cityToAdd.heroImage,
        arrivalDate: '',
        departureDate: '',
        order: trip.cities.length + 1
      };

      // Set temporary dates to encode desired stay duration
      candidateTripCity.arrivalDate = '2000-01-01';
      const tempDep = new Date(2000, 0, duration);
      candidateTripCity.departureDate = `${tempDep.getFullYear()}-01-${String(tempDep.getDate()).padStart(2, '0')}`;

      const newCitiesList = [...trip.cities, candidateTripCity];

      // Synchronize entire route chronologically
      const synced = synchronizeTripRoute(newCitiesList, trip.startDate, trip.itineraryDays, trip.id);

      await onUpdateTrip({
        ...trip,
        cities: synced.cities,
        itineraryDays: synced.itineraryDays,
        startDate: synced.startDate,
        endDate: synced.endDate,
        updatedAt: new Date().toISOString()
      });

      setAddCityModalOpen(false);
    } catch (err) {
      console.error('Failed to add city to route', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '820px' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          marginBottom: '2rem',
          flexWrap: 'wrap',
          gap: '1rem'
        }}
      >
        <div>
          <span className="eyebrow" style={{ marginBottom: '0.4rem' }}>
            Multi-City Route
          </span>
          <h2 className="editorial-title-section">Destinations Sequence</h2>
          <p className="lead-text" style={{ fontSize: '0.95rem', marginTop: '0.25rem' }}>
            Reorder destinations to adjust your travel flow. City stay durations, itinerary dates, and activity assignments are automatically synchronized.
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          icon={<Plus size={15} />}
          onClick={() => {
            setSelectedCity(CITIES_DATA[0]);
            setSearchQuery('');
            setSearchResults([]);
            setStayDays(CITIES_DATA[0].recommendedDurationDays || 3);
            setAddCityModalOpen(true);
          }}
        >
          Add Destination
        </Button>
      </div>

      {/* Visual Sequence Chain */}
      <div
        style={{
          backgroundColor: 'var(--bg-secondary)',
          borderRadius: 'var(--radius-md)',
          padding: '1rem 1.25rem',
          marginBottom: '2rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          overflowX: 'auto',
          border: '1px solid var(--border-light)'
        }}
      >
        <span className="text-xs font-bold text-secondary uppercase" style={{ marginRight: '0.5rem', flexShrink: 0 }}>
          Route Flow:
        </span>
        {trip.cities.map((city, idx) => (
          <React.Fragment key={city.id}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                backgroundColor: 'var(--bg-surface)',
                padding: '0.35rem 0.75rem',
                borderRadius: 'var(--radius-full)',
                fontSize: '0.8125rem',
                fontWeight: 600,
                border: '1px solid var(--border-light)',
                flexShrink: 0
              }}
            >
              <span
                style={{
                  width: 18,
                  height: 18,
                  borderRadius: '50%',
                  backgroundColor: 'var(--accent-primary)',
                  color: '#FFFFFF',
                  fontSize: '0.65rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                {idx + 1}
              </span>
              <span>{city.cityName}</span>
            </div>
            {idx < trip.cities.length - 1 && (
              <ArrowRight size={14} color="var(--text-muted)" style={{ flexShrink: 0 }} />
            )}
          </React.Fragment>
        ))}
      </div>

      {/* City Cards List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {trip.cities.map((city, idx) => {
          const duration = getCityStayDurationDays(city, trip.itineraryDays);

          return (
            <div
              key={city.id}
              className="card"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '1.25rem',
                gap: '1.25rem',
                flexWrap: 'wrap'
              }}
            >
              {/* Left: Sequence number + photo + name */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    backgroundColor: 'var(--accent-primary)',
                    color: '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: '0.875rem',
                    flexShrink: 0
                  }}
                >
                  {idx + 1}
                </div>

                <img
                  src={city.image}
                  alt={city.cityName}
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=200&q=80';
                  }}
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: 'var(--radius-sm)',
                    objectFit: 'cover',
                    flexShrink: 0
                  }}
                />

                <div>
                  <h4 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '0.15rem' }}>
                    {city.cityName}
                  </h4>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                    {city.country} • {duration} {duration === 1 ? 'day stay' : 'days stay'}
                  </div>
                </div>
              </div>

              {/* Middle: Calculated Chronological Dates */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                <Calendar size={14} />
                <span>
                  {city.arrivalDate} → {city.departureDate}
                </span>
              </div>

              {/* Right: Reorder & Remove Actions */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => handleMoveCity(idx, 'up')}
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'var(--bg-secondary)',
                    border: '1px solid var(--border-light)',
                    color: idx === 0 ? 'var(--text-muted)' : 'var(--text-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: idx === 0 ? 'not-allowed' : 'pointer'
                  }}
                  title="Move up in route"
                >
                  <ChevronUp size={16} />
                </button>

                <button
                  type="button"
                  disabled={idx === trip.cities.length - 1}
                  onClick={() => handleMoveCity(idx, 'down')}
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'var(--bg-secondary)',
                    border: '1px solid var(--border-light)',
                    color: idx === trip.cities.length - 1 ? 'var(--text-muted)' : 'var(--text-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: idx === trip.cities.length - 1 ? 'not-allowed' : 'pointer'
                  }}
                  title="Move down in route"
                >
                  <ChevronDown size={16} />
                </button>

                <button
                  type="button"
                  onClick={() => handleRemoveCity(city.cityId, city.cityName)}
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'transparent',
                    color: 'var(--text-muted)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    border: 'none',
                    marginLeft: '0.5rem'
                  }}
                  title="Remove destination"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add City Modal */}
      {addCityModalOpen && (
        <Modal
          isOpen={addCityModalOpen}
          onClose={() => setAddCityModalOpen(false)}
          title="Add Destination to Itinerary"
          subtitle="Select a new city and stay duration to include in your trip."
          maxWidth="520px"
        >
          <form onSubmit={handleAddCitySubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {/* City Picker with Autocomplete Search */}
            <div>
              <label className="text-xs font-semibold text-secondary" style={{ display: 'block', marginBottom: '0.4rem' }}>
                Select Destination
              </label>

              {/* Autocomplete Search Input */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  backgroundColor: 'var(--bg-secondary)',
                  border: '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '0.45rem 0.75rem',
                  marginBottom: '0.65rem',
                  gap: '0.5rem'
                }}
              >
                <Search size={15} color="var(--text-muted)" style={{ flexShrink: 0 }} />
                <input
                  type="text"
                  placeholder="Search worldwide destination (e.g. Kyoto, Florence, Bali)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{
                    flex: 1,
                    border: 'none',
                    background: 'transparent',
                    outline: 'none',
                    fontSize: '0.85rem',
                    color: 'var(--text-primary)'
                  }}
                />
                {isSearching && (
                  <span className="text-xs text-muted" style={{ fontSize: '0.75rem' }}>
                    Searching...
                  </span>
                )}
                {searchQuery && !isSearching && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: 'var(--text-muted)',
                      display: 'flex',
                      alignItems: 'center',
                      padding: 0
                    }}
                  >
                    <X size={15} />
                  </button>
                )}
              </div>

              {/* Destination Cards Grid */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))',
                  gap: '0.5rem',
                  maxHeight: '160px',
                  overflowY: 'auto',
                  padding: '2px'
                }}
              >
                {(searchQuery.trim() ? searchResults : CITIES_DATA).length === 0 && !isSearching ? (
                  <div
                    style={{
                      gridColumn: '1 / -1',
                      textAlign: 'center',
                      padding: '1.5rem',
                      color: 'var(--text-muted)',
                      fontSize: '0.8125rem'
                    }}
                  >
                    No destinations found for "{searchQuery}".
                  </div>
                ) : (
                  (searchQuery.trim() ? searchResults : CITIES_DATA).map((c) => {
                    const isSelected = c.id === selectedCity.id;
                    const alreadyInTrip = trip.cities.some((tc) => tc.cityId === c.id);

                    return (
                      <div
                        key={c.id}
                        onClick={() => {
                          setSelectedCity(c);
                          setStayDays(c.recommendedDurationDays || 3);
                        }}
                        style={{
                          position: 'relative',
                          height: '60px',
                          borderRadius: 'var(--radius-sm)',
                          overflow: 'hidden',
                          cursor: 'pointer',
                          border: `2px solid ${isSelected ? 'var(--accent-primary)' : 'transparent'}`,
                          boxShadow: isSelected ? '0 0 0 1px var(--accent-primary)' : 'none'
                        }}
                      >
                        <img
                          src={c.heroImage}
                          alt={c.name}
                          onError={(e) => {
                            (e.target as HTMLImageElement).src =
                              'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=400&q=80';
                          }}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                        <div
                          style={{
                            position: 'absolute',
                            inset: 0,
                            backgroundColor: 'rgba(17, 19, 23, 0.45)',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#FFFFFF',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            padding: '2px',
                            textAlign: 'center'
                          }}
                        >
                          <span>{c.name} {alreadyInTrip && '✓'}</span>
                          <span style={{ fontSize: '0.625rem', opacity: 0.85, fontWeight: 400 }}>
                            {c.country}
                          </span>
                        </div>
                        {isSelected && (
                          <div
                            style={{
                              position: 'absolute',
                              top: 3,
                              right: 3,
                              backgroundColor: 'var(--accent-primary)',
                              borderRadius: '50%',
                              width: 15,
                              height: 15,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: '#FFFFFF'
                            }}
                          >
                            <Check size={9} strokeWidth={3} />
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Stay Duration (Days) */}
            <div>
              <label
                className="text-xs font-semibold text-secondary"
                style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.35rem' }}
              >
                <Clock size={13} /> Stay Duration (Days)
              </label>
              <input
                type="number"
                min={1}
                max={14}
                value={stayDays}
                onChange={(e) => setStayDays(Math.max(1, parseInt(e.target.value) || 1))}
                required
                style={{
                  width: '100%',
                  padding: '0.65rem 0.85rem',
                  backgroundColor: 'var(--bg-secondary)',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.875rem',
                  border: '1px solid var(--border-light)'
                }}
              />
              <span className="text-xs text-muted" style={{ display: 'block', marginTop: '0.3rem' }}>
                Dates and itinerary days will be seamlessly appended right after the previous destination.
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
              <Button variant="ghost" type="button" onClick={() => setAddCityModalOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" type="submit" loading={loading}>
                Add to Route
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

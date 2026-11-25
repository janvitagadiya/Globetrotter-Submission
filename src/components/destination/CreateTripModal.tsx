import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { useTrip } from '../../context/TripContext';
import { CITIES_DATA } from '../../data/citiesData';
import { cityService } from '../../services';
import type { City } from '../../types';
import { Calendar, Sparkles, Users, Search, X, Check } from 'lucide-react';
import { useCurrency } from '../../context/CurrencyContext';

interface CreateTripModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultCityId?: string;
}

export const CreateTripModal: React.FC<CreateTripModalProps> = ({
  isOpen,
  onClose,
  defaultCityId
}) => {
  const navigate = useNavigate();
  const { createTrip } = useTrip();
  const { currency } = useCurrency();

  const [title, setTitle] = useState('');
  const [selectedCity, setSelectedCity] = useState<City>(CITIES_DATA[0]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<City[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const [startDate, setStartDate] = useState(() => {
    const today = new Date();
    today.setDate(today.getDate() + 14);
    return today.toISOString().split('T')[0];
  });
  const [endDate, setEndDate] = useState(() => {
    const end = new Date();
    end.setDate(end.getDate() + 20);
    return end.toISOString().split('T')[0];
  });
  const [travelersCount, setTravelersCount] = useState(2);
  const [loading, setLoading] = useState(false);

  // Initialize selected city from defaultCityId if provided
  useEffect(() => {
    if (defaultCityId) {
      cityService.getCityById(defaultCityId).then((city) => {
        if (city) {
          setSelectedCity(city);
          setTitle(`Trip to ${city.name}`);
        }
      });
    } else {
      setSelectedCity(CITIES_DATA[0]);
    }
  }, [defaultCityId, isOpen]);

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

  const displayCities = searchQuery.trim() ? searchResults : CITIES_DATA;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !selectedCity) return;

    setLoading(true);
    try {
      const trip = await createTrip({
        title: title.trim(),
        initialCityId: selectedCity.id,
        startDate,
        endDate,
        travelersCount,
        currency,
        coverImage: selectedCity.heroImage
      });

      onClose();
      navigate(`/trip/${trip.id}`);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Plan a New Trip"
      subtitle="Search any worldwide destination and choose your travel dates."
      maxWidth="540px"
    >
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {/* Destination Picker */}
        <div>
          <label
            style={{
              display: 'block',
              fontFamily: 'var(--font-display)',
              fontSize: '0.8125rem',
              fontWeight: 600,
              color: 'var(--text-secondary)',
              marginBottom: '0.5rem'
            }}
          >
            Starting Destination
          </label>

          {/* Autocomplete Search Bar */}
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
              placeholder="Search worldwide cities, regions, islands (e.g. Zurich, Bali, Kyoto)..."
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
            {displayCities.length === 0 && !isSearching ? (
              <div
                style={{
                  gridColumn: '1 / -1',
                  textAlign: 'center',
                  padding: '1.5rem',
                  color: 'var(--text-muted)',
                  fontSize: '0.8125rem'
                }}
              >
                No destinations found for "{searchQuery}". Try a different keyword.
              </div>
            ) : (
              displayCities.map((city) => {
                const isSelected = selectedCity.id === city.id;
                return (
                  <div
                    key={city.id}
                    onClick={() => {
                      setSelectedCity(city);
                      if (!title || title.startsWith('Trip to ')) {
                        setTitle(`Trip to ${city.name}`);
                      }
                    }}
                    style={{
                      position: 'relative',
                      height: '65px',
                      borderRadius: 'var(--radius-sm)',
                      overflow: 'hidden',
                      cursor: 'pointer',
                      border: `2px solid ${isSelected ? 'var(--accent-primary)' : 'transparent'}`,
                      boxShadow: isSelected ? '0 0 0 1px var(--accent-primary)' : 'none'
                    }}
                  >
                    <img
                      src={city.heroImage}
                      alt={city.name}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        background: 'rgba(17, 19, 23, 0.45)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#FFFFFF',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        fontFamily: 'var(--font-display)',
                        textAlign: 'center',
                        padding: '4px'
                      }}
                    >
                      <span>{city.name}</span>
                      <span style={{ fontSize: '0.625rem', opacity: 0.85, fontWeight: 400 }}>
                        {city.country}
                      </span>
                    </div>
                    {isSelected && (
                      <div
                        style={{
                          position: 'absolute',
                          top: 4,
                          right: 4,
                          backgroundColor: 'var(--accent-primary)',
                          borderRadius: '50%',
                          width: 16,
                          height: 16,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#FFFFFF'
                        }}
                      >
                        <Check size={10} strokeWidth={3} />
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Trip Title */}
        <div>
          <label
            htmlFor="trip-title"
            style={{
              display: 'block',
              fontFamily: 'var(--font-display)',
              fontSize: '0.8125rem',
              fontWeight: 600,
              color: 'var(--text-secondary)',
              marginBottom: '0.4rem'
            }}
          >
            Trip Title
          </label>
          <input
            id="trip-title"
            type="text"
            placeholder={`e.g. Summer in ${selectedCity.name}`}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            style={{
              width: '100%',
              padding: '0.75rem 1rem',
              backgroundColor: 'var(--bg-secondary)',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.9rem',
              color: 'var(--text-primary)'
            }}
          />
        </div>

        {/* Dates */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div>
            <label
              htmlFor="start-date"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
                fontFamily: 'var(--font-display)',
                fontSize: '0.8125rem',
                fontWeight: 600,
                color: 'var(--text-secondary)',
                marginBottom: '0.4rem'
              }}
            >
              <Calendar size={14} /> Start Date
            </label>
            <input
              id="start-date"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '0.65rem 0.85rem',
                backgroundColor: 'var(--bg-secondary)',
                border: '1px solid var(--border-light)',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.875rem'
              }}
            />
          </div>

          <div>
            <label
              htmlFor="end-date"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
                fontFamily: 'var(--font-display)',
                fontSize: '0.8125rem',
                fontWeight: 600,
                color: 'var(--text-secondary)',
                marginBottom: '0.4rem'
              }}
            >
              <Calendar size={14} /> End Date
            </label>
            <input
              id="end-date"
              type="date"
              value={endDate}
              min={startDate}
              onChange={(e) => setEndDate(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '0.65rem 0.85rem',
                backgroundColor: 'var(--bg-secondary)',
                border: '1px solid var(--border-light)',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.875rem'
              }}
            />
          </div>
        </div>

        {/* Travelers Count */}
        <div>
          <label
            htmlFor="travelers"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.35rem',
              fontFamily: 'var(--font-display)',
              fontSize: '0.8125rem',
              fontWeight: 600,
              color: 'var(--text-secondary)',
              marginBottom: '0.4rem'
            }}
          >
            <Users size={14} /> Travelers
          </label>
          <select
            id="travelers"
            value={travelersCount}
            onChange={(e) => setTravelersCount(Number(e.target.value))}
            style={{
              width: '100%',
              padding: '0.65rem 0.85rem',
              backgroundColor: 'var(--bg-secondary)',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.875rem'
            }}
          >
            <option value={1}>1 Solo Explorer</option>
            <option value={2}>2 Travelers (Couple / Friends)</option>
            <option value={3}>3 Travelers</option>
            <option value={4}>4 Travelers (Small Group)</option>
            <option value={6}>6+ Travelers (Group / Family)</option>
          </select>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
          <Button variant="ghost" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            type="submit"
            loading={loading}
            icon={<Sparkles size={16} />}
          >
            Create Itinerary
          </Button>
        </div>
      </form>
    </Modal>
  );
};

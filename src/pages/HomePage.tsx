import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Compass, Heart } from 'lucide-react';
import { Button } from '../components/common/Button';
import { HeroSection } from '../components/hero/HeroSection';
import { CityCard } from '../components/destination/CityCard';
import { cityService } from '../services';
import type { City } from '../types';
import { useTrip } from '../context/TripContext';
import { useSaved } from '../context/SavedContext';

interface HomePageProps {
  onOpenCreateTrip?: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onOpenCreateTrip }) => {
  const navigate = useNavigate();
  const { trips } = useTrip();
  const { savedItems } = useSaved();

  const [featuredCities, setFeaturedCities] = useState<City[]>([]);
  const [activeCollection, setActiveCollection] = useState<'romantic' | 'cultural' | 'nature' | 'budget'>('romantic');
  const [collectionCities, setCollectionCities] = useState<City[]>([]);
  const [savedCitiesList, setSavedCitiesList] = useState<City[]>([]);

  useEffect(() => {
    cityService.getFeaturedCities().then(setFeaturedCities);
  }, []);

  useEffect(() => {
    cityService.getCities().then((all) => {
      if (activeCollection === 'romantic') {
        setCollectionCities(all.filter((c) => ['paris', 'rome', 'amsterdam'].includes(c.id)));
      } else if (activeCollection === 'cultural') {
        setCollectionCities(all.filter((c) => ['kyoto', 'rome', 'tokyo', 'barcelona'].includes(c.id)));
      } else if (activeCollection === 'nature') {
        setCollectionCities(all.filter((c) => ['banff', 'bali', 'cape-town'].includes(c.id)));
      } else if (activeCollection === 'budget') {
        setCollectionCities(all.filter((c) => c.costLevel === 'budget'));
      }

      // Saved destinations preview
      const saved = all.filter((c) => savedItems.some((s) => s.cityId === c.id));
      setSavedCitiesList(saved.slice(0, 3));
    });
  }, [activeCollection, savedItems]);

  const collections: { id: 'romantic' | 'cultural' | 'nature' | 'budget'; label: string; description: string }[] = [
    { id: 'romantic', label: 'Bohemian & Romance', description: 'Idyllic canals, grand boulevards, and twilight dinners' },
    { id: 'cultural', label: 'Heritage & Dynasties', description: 'Ancient temples, Renaissance art, and historic machiyas' },
    { id: 'nature', label: 'Glaciers & Nature', description: 'Alpine peaks, emerald rice terraces, and coastal sanctuaries' },
    { id: 'budget', label: 'Budget Backpacking', description: 'Unforgettable world adventures under $100 per day' }
  ];

  return (
    <div>
      {/* Editorial Photo-First Hero with Dropdown Autocomplete */}
      <HeroSection />

      {/* Active Trip Banner (if user has active trips) */}
      {trips.length > 0 && (
        <section
          style={{
            backgroundColor: 'var(--bg-dark)',
            color: '#FFFFFF',
            padding: '1.25rem 0',
            borderBottom: '1px solid var(--border-dark)'
          }}
        >
          <div
            className="container"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '1rem'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 'var(--radius-sm)',
                  overflow: 'hidden',
                  flexShrink: 0
                }}
              >
                <img
                  src={trips[0].coverImage}
                  alt={trips[0].title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
              <div>
                <span className="eyebrow eyebrow-light" style={{ fontSize: '0.65rem' }}>
                  Current Itinerary in Progress
                </span>
                <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>
                  {trips[0].title} ({trips[0].startDate} → {trips[0].endDate})
                </div>
              </div>
            </div>

            <Button
              variant="white"
              size="sm"
              icon={<ArrowRight size={14} />}
              iconPosition="right"
              onClick={() => navigate(`/trip/${trips[0].id}`)}
            >
              Resume Planning
            </Button>
          </div>
        </section>
      )}

      {/* Curated Destinations Showcase */}
      <section style={{ padding: '5rem 0 4rem 0', backgroundColor: 'var(--bg-primary)' }}>
        <div className="container">
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              marginBottom: '2.5rem',
              flexWrap: 'wrap',
              gap: '1rem'
            }}
          >
            <div>
              <span className="eyebrow" style={{ marginBottom: '0.5rem' }}>
                Featured Escapes
              </span>
              <h2 className="editorial-title-section">Curated World Destinations</h2>
            </div>
            <Button
              variant="secondary"
              onClick={() => navigate('/explore')}
              icon={<ArrowRight size={16} />}
              iconPosition="right"
            >
              Explore All Destinations
            </Button>
          </div>

          <div className="grid-cities">
            {featuredCities.map((city) => (
              <CityCard key={city.id} city={city} />
            ))}
          </div>
        </div>
      </section>

      {/* Editorial Curated Collections Section */}
      <section
        style={{
          padding: '5rem 0',
          backgroundColor: 'var(--bg-surface)',
          borderTop: '1px solid var(--border-light)',
          borderBottom: '1px solid var(--border-light)'
        }}
      >
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '640px', margin: '0 auto 2.5rem auto' }}>
            <span className="eyebrow" style={{ marginBottom: '0.5rem' }}>
              Travel Curations
            </span>
            <h2 className="editorial-title-section" style={{ marginBottom: '0.75rem' }}>
              Inspiration by Travel Style
            </h2>
            <p className="lead-text" style={{ fontSize: '1rem' }}>
              Whether you yearn for classical heritage, mountain treks, or romantic escapes, explore hand-selected spots.
            </p>
          </div>

          {/* Collection Tab Selector */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              gap: '0.65rem',
              flexWrap: 'wrap',
              marginBottom: '2.5rem'
            }}
          >
            {collections.map((col) => {
              const isActive = activeCollection === col.id;
              return (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => setActiveCollection(col.id)}
                  style={{
                    padding: '0.55rem 1.15rem',
                    borderRadius: 'var(--radius-full)',
                    fontFamily: 'var(--font-display)',
                    fontSize: '0.875rem',
                    fontWeight: isActive ? 700 : 500,
                    backgroundColor: isActive ? 'var(--accent-primary)' : 'var(--bg-secondary)',
                    color: isActive ? '#FFFFFF' : 'var(--text-secondary)',
                    border: '1px solid var(--border-light)',
                    cursor: 'pointer',
                    transition: 'all var(--transition-fast)'
                  }}
                >
                  {col.label}
                </button>
              );
            })}
          </div>

          {/* Collection Grid */}
          <div className="grid-cities">
            {collectionCities.map((city) => (
              <CityCard key={city.id} city={city} />
            ))}
          </div>
        </div>
      </section>

      {/* Saved Wishlist Preview Section (if any saved) */}
      {savedCitiesList.length > 0 && (
        <section style={{ padding: '4.5rem 0', backgroundColor: 'var(--bg-primary)' }}>
          <div className="container">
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
                  <Heart size={13} fill="currentColor" /> Your Wishlist
                </span>
                <h2 className="editorial-title-section">Saved Destinations</h2>
              </div>
              <Button variant="secondary" size="sm" onClick={() => navigate('/saved')}>
                View Wishlist ({savedItems.length})
              </Button>
            </div>

            <div className="grid-cities">
              {savedCitiesList.map((city) => (
                <CityCard key={city.id} city={city} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Editorial Trip Planning Prompt Banner */}
      <section
        style={{
          padding: '5rem 0',
          backgroundColor: 'var(--bg-secondary)',
          borderTop: '1px solid var(--border-light)',
          borderBottom: '1px solid var(--border-light)'
        }}
      >
        <div className="container" style={{ textAlign: 'center', maxWidth: '720px' }}>
          <span className="eyebrow" style={{ marginBottom: '0.75rem' }}>
            Seamless Itinerary Building
          </span>
          <h2 className="editorial-title-section" style={{ marginBottom: '1rem' }}>
            From "Where should I go?" to "My complete trip is planned."
          </h2>
          <p className="lead-text" style={{ marginBottom: '2rem' }}>
            Sequence multiple cities, schedule hand-picked activities by time of day, calculate accommodation and dining estimates, and generate a shareable trip timeline.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <Button
              variant="primary"
              size="lg"
              onClick={() => navigate('/signup')}
              icon={<ArrowRight size={18} />}
              iconPosition="right"
            >
              Sign Up & Start Planning
            </Button>
            <Button
              variant="secondary"
              size="lg"
              onClick={onOpenCreateTrip || (() => navigate('/trips?action=create'))}
              icon={<Compass size={18} />}
            >
              Plan as Guest
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

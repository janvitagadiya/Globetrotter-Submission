import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, Compass } from 'lucide-react';
import { useSaved } from '../context/SavedContext';
import { cityService } from '../services';
import type { City, Continent } from '../types';
import { CityCard } from '../components/destination/CityCard';
import { Button } from '../components/common/Button';

export const SavedPage: React.FC = () => {
  const navigate = useNavigate();
  const { savedItems } = useSaved();
  const [savedCities, setSavedCities] = useState<City[]>([]);
  const [selectedContinent, setSelectedContinent] = useState<Continent | 'all'>('all');
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    setLoading(true);
    cityService.getCities().then((all) => {
      const filtered = all.filter((c) => savedItems.some((s) => s.cityId === c.id));
      setSavedCities(filtered);
      setLoading(false);
    });
  }, [savedItems]);

  const displayedCities = savedCities.filter(
    (c) => selectedContinent === 'all' || c.continent === selectedContinent
  );

  const continents: { label: string; value: Continent | 'all' }[] = [
    { label: 'All Regions', value: 'all' },
    { label: 'Europe', value: 'Europe' },
    { label: 'Asia', value: 'Asia' },
    { label: 'Americas', value: 'Americas' },
    { label: 'Africa', value: 'Africa' }
  ];

  return (
    <div style={{ padding: '3rem 0 6rem 0' }}>
      <div className="container">
        {/* Page Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            marginBottom: '2.5rem',
            flexWrap: 'wrap',
            gap: '1.5rem'
          }}
        >
          <div>
            <span className="eyebrow" style={{ marginBottom: '0.4rem' }}>
              <Heart size={13} fill="currentColor" /> Wishlist Bookmarks
            </span>
            <h1 className="editorial-title-page">Saved Destinations</h1>
            <p className="lead-text" style={{ maxWidth: '600px', marginTop: '0.5rem' }}>
              Your personal bucket list of world destinations saved for future travel itineraries.
            </p>
          </div>

          <Button
            variant="secondary"
            icon={<Compass size={16} />}
            onClick={() => navigate('/explore')}
          >
            Explore More Destinations
          </Button>
        </div>

        {/* Region Filter Pills */}
        {savedCities.length > 0 && (
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
            {continents.map((item) => {
              const isActive = selectedContinent === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setSelectedContinent(item.value)}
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
        )}

        {/* Saved Destinations Content Grid */}
        {loading ? (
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
            <p className="text-sm">Loading wishlist...</p>
          </div>
        ) : savedCities.length === 0 ? (
          <div
            className="card"
            style={{
              textAlign: 'center',
              padding: '5rem 2rem',
              maxWidth: '540px',
              margin: '2rem auto'
            }}
          >
            <div
              style={{
                width: 54,
                height: 54,
                borderRadius: '50%',
                backgroundColor: 'rgba(216, 86, 55, 0.1)',
                color: 'var(--accent-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1.25rem auto'
              }}
            >
              <Heart size={26} />
            </div>
            <h3 className="editorial-title-card" style={{ marginBottom: '0.5rem' }}>
              Your wishlist is empty
            </h3>
            <p className="text-sm text-secondary" style={{ marginBottom: '1.5rem' }}>
              Discover world cities, click the heart icon on any photo card, and curate your dream destinations list.
            </p>
            <Button
              variant="primary"
              icon={<Compass size={16} />}
              onClick={() => navigate('/explore')}
            >
              Browse Curated Destinations
            </Button>
          </div>
        ) : (
          <div className="grid-cities">
            {displayedCities.map((city) => (
              <CityCard key={city.id} city={city} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

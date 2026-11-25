import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Sparkles, ArrowRight } from 'lucide-react';
import { Button } from '../common/Button';
import { cityService } from '../../services';
import type { City } from '../../types';
import { useCurrency } from '../../context/CurrencyContext';

export const HeroSection: React.FC = () => {
  const navigate = useNavigate();
  const { formatPrice } = useCurrency();
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState<City[]>([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSuggestions([]);
      setIsDropdownOpen(false);
      return;
    }

    const timer = setTimeout(() => {
      cityService.searchCities(searchQuery).then((res) => {
        setSuggestions(res.slice(0, 4));
        setIsDropdownOpen(true);
      });
    }, 200);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsDropdownOpen(false);
    if (searchQuery.trim()) {
      navigate(`/explore?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/explore');
    }
  };

  return (
    <section
      style={{
        position: 'relative',
        minHeight: '88vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#FFFFFF',
        overflow: 'hidden',
        backgroundColor: '#111317'
      }}
    >
      {/* Editorial Hero Background Image */}
      <img
        src="https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=2000&q=85"
        alt="Panoramic view of Paris sunrise over the Seine"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: 'center 40%',
          filter: 'brightness(0.85)'
        }}
      />

      {/* Restrained Dark Gradient Overlay for optimal readability */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'var(--overlay-hero)'
        }}
      />

      {/* Hero Content Container */}
      <div
        className="container"
        style={{
          position: 'relative',
          zIndex: 10,
          textAlign: 'center',
          maxWidth: '860px',
          paddingTop: '3rem',
          paddingBottom: '3rem'
        }}
      >
        <span
          className="eyebrow eyebrow-light"
          style={{ marginBottom: '1.25rem' }}
        >
          <Sparkles size={14} /> Curated Editorial Travel
        </span>

        <h1 className="editorial-title-hero" style={{ marginBottom: '1.5rem' }}>
          Where will your next journey take you?
        </h1>

        <p
          className="lead-text-light"
          style={{
            maxWidth: '620px',
            margin: '0 auto 2rem auto',
            opacity: 0.95
          }}
        >
          Explore hand-picked destinations, craft multi-city itineraries, estimate realistic budgets, and build your perfect trip in one calm place.
        </p>

        {/* Primary Hero Call to Action Group */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '1rem',
            marginBottom: '2.25rem',
            flexWrap: 'wrap'
          }}
        >
          <Button
            variant="primary"
            size="lg"
            icon={<ArrowRight size={17} />}
            iconPosition="right"
            onClick={() => navigate('/signup')}
            style={{
              boxShadow: '0 8px 24px rgba(216, 86, 55, 0.45)',
              padding: '0.85rem 1.85rem',
              fontSize: '0.95rem'
            }}
          >
            Sign Up / Get Started Free
          </Button>
          <Button
            variant="white"
            size="lg"
            onClick={() => navigate('/explore')}
            style={{
              padding: '0.85rem 1.6rem',
              fontSize: '0.95rem'
            }}
          >
            Explore Destinations
          </Button>
        </div>

        {/* Hero Search Bar with Dropdown Container */}
        <div ref={dropdownRef} style={{ position: 'relative', maxWidth: '580px', margin: '0 auto 1.5rem auto' }}>
          <form
            onSubmit={handleSearchSubmit}
            style={{
              display: 'flex',
              alignItems: 'center',
              backgroundColor: '#FFFFFF',
              borderRadius: 'var(--radius-full)',
              padding: '0.4rem 0.6rem 0.4rem 1.25rem',
              boxShadow: '0 12px 35px rgba(0, 0, 0, 0.25)',
              color: 'var(--text-primary)'
            }}
          >
            <Search size={18} color="var(--text-muted)" style={{ marginRight: '0.75rem', flexShrink: 0 }} />
            <input
              type="text"
              placeholder="Search cities, countries, or landmarks (e.g. Paris, Tokyo, Colosseum)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => {
                if (suggestions.length > 0) setIsDropdownOpen(true);
              }}
              style={{
                flex: 1,
                border: 'none',
                outline: 'none',
                fontSize: '0.925rem',
                color: 'var(--text-primary)'
              }}
            />
            <Button variant="primary" type="submit" size="sm">
              Explore
            </Button>
          </form>

          {/* Instant Search Suggestions Dropdown */}
          {isDropdownOpen && suggestions.length > 0 && (
            <div
              style={{
                position: 'absolute',
                top: 'calc(100% + 8px)',
                left: 0,
                right: 0,
                backgroundColor: 'var(--bg-surface)',
                borderRadius: 'var(--radius-lg)',
                boxShadow: 'var(--shadow-xl)',
                border: '1px solid var(--border-light)',
                overflow: 'hidden',
                zIndex: 20,
                textAlign: 'left',
                animation: 'slideDown 0.15s ease-out'
              }}
            >
              <div
                style={{
                  padding: '0.75rem 1rem 0.5rem 1rem',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  color: 'var(--text-muted)',
                  borderBottom: '1px solid var(--border-light)'
                }}
              >
                Suggested Destinations
              </div>

              {suggestions.map((city) => (
                <div
                  key={city.id}
                  onClick={() => {
                    setIsDropdownOpen(false);
                    navigate(`/city/${city.id}`);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.75rem 1rem',
                    borderBottom: '1px solid var(--border-light)',
                    cursor: 'pointer',
                    transition: 'background-color 0.15s ease',
                    color: 'var(--text-primary)'
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-secondary)')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <img
                      src={city.heroImage}
                      alt={city.name}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=120&q=80';
                      }}
                      style={{
                        width: 42,
                        height: 42,
                        borderRadius: 'var(--radius-sm)',
                        objectFit: 'cover'
                      }}
                    />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.925rem' }}>{city.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                        {city.country} • {city.continent}
                      </div>
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--accent-primary)' }}>
                      ~{formatPrice(city.avgDailyCostUSD)}/d
                    </span>
                  </div>
                </div>
              ))}

              <div
                onClick={() => {
                  setIsDropdownOpen(false);
                  navigate(`/explore?q=${encodeURIComponent(searchQuery)}`);
                }}
                style={{
                  padding: '0.75rem 1rem',
                  fontSize: '0.8125rem',
                  color: 'var(--accent-primary)',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.35rem',
                  cursor: 'pointer',
                  backgroundColor: 'var(--bg-secondary)'
                }}
              >
                View all results for "{searchQuery}" <ArrowRight size={14} />
              </div>
            </div>
          )}
        </div>

        {/* Quick Suggestion Pills */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem',
            flexWrap: 'wrap',
            fontSize: '0.8125rem'
          }}
        >
          <span style={{ color: 'rgba(255,255,255,0.75)' }}>Popular destinations:</span>
          {['Paris', 'Tokyo', 'Rome', 'Bali', 'Banff', 'Barcelona'].map((city) => (
            <button
              key={city}
              type="button"
              onClick={() => navigate(`/explore?q=${city}`)}
              style={{
                color: '#FFFFFF',
                backgroundColor: 'rgba(255, 255, 255, 0.15)',
                padding: '3px 10px',
                borderRadius: 'var(--radius-full)',
                fontSize: '0.75rem',
                fontWeight: 600,
                backdropFilter: 'blur(4px)',
                transition: 'background-color 0.2s',
                cursor: 'pointer'
              }}
            >
              {city}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

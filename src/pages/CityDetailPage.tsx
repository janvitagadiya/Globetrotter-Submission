import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Calendar,
  DollarSign,
  Clock,
  Heart,
  Plus,
  Sparkles,
  ChevronLeft,
  Images,
  CheckCircle2
} from 'lucide-react';
import { cityService, activityService, imageService } from '../services';
import type { City, Activity, ActivityCategory } from '../types';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { ActivityCard } from '../components/activity/ActivityCard';
import { ActivityFilterBar } from '../components/activity/ActivityFilterBar';
import { AddToItineraryModal } from '../components/activity/AddToItineraryModal';
import { GalleryModal } from '../components/destination/GalleryModal';
import { useSaved } from '../context/SavedContext';
import { useCurrency } from '../context/CurrencyContext';
import { RELIABLE_FALLBACK_IMAGES } from '../services/image/imageService';

interface CityDetailPageProps {
  onOpenCreateTrip?: (cityId: string) => void;
}

export const CityDetailPage: React.FC<CityDetailPageProps> = ({ onOpenCreateTrip }) => {
  const { cityId } = useParams<{ cityId: string }>();
  const navigate = useNavigate();
  const { isSaved, toggleSaved } = useSaved();
  const { formatPrice } = useCurrency();

  const [city, setCity] = useState<City | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<ActivityCategory | 'all'>('all');
  const [activitySearch, setActivitySearch] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);

  // Gallery Modal
  const [galleryOpen, setGalleryOpen] = useState<boolean>(false);

  // Add Activity Modal & Toast
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!cityId) return;
    setLoading(true);
    Promise.all([
      cityService.getCityById(cityId),
      activityService.getActivitiesByCity(cityId)
    ]).then(([cityRes, actRes]) => {
      setCity(cityRes);
      setActivities(actRes);
      setLoading(false);
    });
  }, [cityId]);

  // Track download when photo is displayed
  useEffect(() => {
    if (city?.imageAttribution?.downloadLocation) {
      imageService.trackDownload(city.imageAttribution.downloadLocation);
    }
  }, [city]);

  const categories: { label: string; value: ActivityCategory | 'all' }[] = [
    { label: 'All Activities', value: 'all' },
    { label: 'Culture & Heritage', value: 'culture' },
    { label: 'Sightseeing', value: 'sightseeing' },
    { label: 'Food & Dining', value: 'food' },
    { label: 'Nature & Outdoors', value: 'nature' },
    { label: 'Adventure', value: 'adventure' },
    { label: 'Entertainment', value: 'entertainment' }
  ];

  // Filter activities by category and text search
  const filteredActivities = activities.filter((act) => {
    const matchesCategory = selectedCategory === 'all' || act.category === selectedCategory;
    const matchesSearch =
      activitySearch.trim() === '' ||
      act.name.toLowerCase().includes(activitySearch.toLowerCase()) ||
      act.description.toLowerCase().includes(activitySearch.toLowerCase()) ||
      act.tags.some((t) => t.toLowerCase().includes(activitySearch.toLowerCase()));

    return matchesCategory && matchesSearch;
  });

  const handleActivityScheduled = (tripTitle: string, activityName: string) => {
    setToastMessage(`Scheduled "${activityName}" into ${tripTitle}!`);
    setTimeout(() => setToastMessage(null), 3500);
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '6rem 0', color: 'var(--text-muted)' }}>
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
        <p className="text-sm">Loading destination details...</p>
      </div>
    );
  }

  if (!city) {
    return (
      <div className="container" style={{ padding: '6rem 0', textAlign: 'center' }}>
        <h2 style={{ marginBottom: '1rem' }}>Destination Not Found</h2>
        <Button variant="secondary" onClick={() => navigate('/explore')}>
          Back to Explorer
        </Button>
      </div>
    );
  }

  const saved = isSaved(city.id);
  const fallbackHero = RELIABLE_FALLBACK_IMAGES[city.continent] || RELIABLE_FALLBACK_IMAGES.default;

  return (
    <div style={{ paddingBottom: '6rem' }}>
      {/* Toast Feedback */}
      {toastMessage && (
        <div
          style={{
            position: 'fixed',
            bottom: '2rem',
            right: '2rem',
            zIndex: 1500,
            backgroundColor: 'var(--bg-dark)',
            color: '#FFFFFF',
            padding: '0.85rem 1.25rem',
            borderRadius: 'var(--radius-md)',
            boxShadow: 'var(--shadow-lg)',
            fontSize: '0.875rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            border: '1px solid var(--border-dark)',
            animation: 'slideInRight 0.25s ease-out'
          }}
        >
          <CheckCircle2 size={16} color="#4ADE80" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Immersive Photo-Led Hero */}
      <section
        style={{
          position: 'relative',
          minHeight: '68vh',
          display: 'flex',
          alignItems: 'flex-end',
          color: '#FFFFFF',
          overflow: 'hidden',
          backgroundColor: '#111317'
        }}
      >
        <img
          src={city.heroImage || fallbackHero}
          alt={city.name}
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            if (target.src !== fallbackHero) {
              target.src = fallbackHero;
            }
          }}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            filter: 'brightness(0.86)'
          }}
        />
        <div style={{ position: 'absolute', inset: 0, background: 'var(--overlay-hero)' }} />

        {/* Unsplash / Wikimedia Photo Attribution Badge */}
        {city.imageAttribution && (
          <div
            style={{
              position: 'absolute',
              bottom: '12px',
              right: '16px',
              zIndex: 15,
              fontSize: '0.725rem',
              color: 'rgba(255, 255, 255, 0.8)',
              backgroundColor: 'rgba(17, 19, 23, 0.65)',
              backdropFilter: 'blur(6px)',
              padding: '3px 10px',
              borderRadius: 'var(--radius-full)',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              border: '1px solid rgba(255, 255, 255, 0.12)'
            }}
          >
            <span>Photo by</span>
            <a
              href={city.imageAttribution.photographerUrl || '#'}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: '#FFFFFF', fontWeight: 600, textDecoration: 'underline' }}
            >
              {city.imageAttribution.photographerName}
            </a>
            <span>on</span>
            <a
              href={
                city.imageAttribution.sourceUrl ||
                'https://unsplash.com/?utm_source=GlobeTrotter&utm_medium=referral'
              }
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: '#FFFFFF', fontWeight: 600, textDecoration: 'underline' }}
            >
              {city.imageAttribution.source === 'unsplash' ? 'Unsplash' : 'Wikimedia Commons'}
            </a>
          </div>
        )}

        <div className="container" style={{ position: 'relative', zIndex: 10, paddingBottom: '3.5rem', paddingTop: '3rem' }}>
          {/* Back Button */}
          <button
            type="button"
            onClick={() => navigate(-1)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              color: 'rgba(255, 255, 255, 0.85)',
              fontSize: '0.875rem',
              marginBottom: '1.5rem',
              cursor: 'pointer',
              background: 'transparent',
              border: 'none'
            }}
          >
            <ChevronLeft size={16} /> Back to Destinations
          </button>

          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '1.5rem'
            }}
          >
            <div>
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
                <Badge variant="dark" icon={<MapPin size={12} />}>
                  {city.country} • {city.continent}
                </Badge>
                <Badge variant="dark">
                  {city.costLevel === 'luxury' ? '$$$ Luxury' : city.costLevel === 'budget' ? '$ Budget' : '$$ Moderate'}
                </Badge>
              </div>

              <h1
                className="editorial-title-hero"
                style={{ fontSize: 'clamp(2.5rem, 5vw, 4.25rem)', marginBottom: '0.5rem' }}
              >
                {city.name}
              </h1>

              <p className="lead-text-light" style={{ maxWidth: '680px', opacity: 0.95 }}>
                {city.tagline}
              </p>
            </div>

            {/* Header Actions */}
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              {/* Photo Gallery Button */}
              {city.galleryImages && city.galleryImages.length > 0 && (
                <button
                  type="button"
                  onClick={() => setGalleryOpen(true)}
                  className="btn btn-white"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
                >
                  <Images size={16} /> Photos ({city.galleryImages.length + 1})
                </button>
              )}

              {/* Save / Wishlist Button */}
              <button
                type="button"
                onClick={() => toggleSaved(city.id)}
                className="btn btn-white"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
              >
                <Heart size={16} color={saved ? '#EF4444' : 'currentColor'} fill={saved ? '#EF4444' : 'none'} />
                <span>{saved ? 'Saved in Wishlist' : 'Save City'}</span>
              </button>

              {/* Plan Trip CTA */}
              <Button
                variant="primary"
                onClick={() => {
                  if (onOpenCreateTrip) {
                    onOpenCreateTrip(city.id);
                  } else {
                    navigate(`/trips?action=create&cityId=${city.id}`);
                  }
                }}
                icon={<Plus size={16} />}
              >
                Plan Trip with {city.name}
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Overview Metrics & Stats */}
      <section style={{ padding: '4rem 0 3rem 0', backgroundColor: 'var(--bg-primary)' }}>
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '1.25rem',
              marginBottom: '3.5rem'
            }}
          >
            <div className="card" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-primary)', marginBottom: '0.5rem' }}>
                <DollarSign size={18} />
                <span className="text-xs font-semibold uppercase" style={{ letterSpacing: '0.08em' }}>Daily Budget</span>
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: 700, fontFamily: 'var(--font-display)', marginBottom: '0.2rem' }}>
                ~{formatPrice(city.avgDailyCostUSD)}
              </div>
              <p className="text-xs text-secondary">Estimated lodging, food & local transit</p>
            </div>

            <div className="card" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-primary)', marginBottom: '0.5rem' }}>
                <Clock size={18} />
                <span className="text-xs font-semibold uppercase" style={{ letterSpacing: '0.08em' }}>Duration</span>
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: 700, fontFamily: 'var(--font-display)', marginBottom: '0.2rem' }}>
                {city.recommendedDurationDays} Days
              </div>
              <p className="text-xs text-secondary">Ideal stay to explore top sights</p>
            </div>

            <div className="card" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-primary)', marginBottom: '0.5rem' }}>
                <Calendar size={18} />
                <span className="text-xs font-semibold uppercase" style={{ letterSpacing: '0.08em' }}>Best Season</span>
              </div>
              <div style={{ fontSize: '1.2rem', fontWeight: 700, fontFamily: 'var(--font-display)', marginBottom: '0.2rem' }}>
                {city.bestTimeToVisit}
              </div>
              <p className="text-xs text-secondary">Optimal weather & pleasant crowds</p>
            </div>

            <div className="card" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-primary)', marginBottom: '0.5rem' }}>
                <Sparkles size={18} />
                <span className="text-xs font-semibold uppercase" style={{ letterSpacing: '0.08em' }}>Highlights</span>
              </div>
              <div style={{ fontSize: '1.2rem', fontWeight: 700, fontFamily: 'var(--font-display)', marginBottom: '0.2rem' }}>
                {city.highlights.length} Icons
              </div>
              <p className="text-xs text-secondary">{city.highlights.slice(0, 2).join(', ')}</p>
            </div>
          </div>

          {/* Editorial Description & Highlights */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(0, 1.8fr) minmax(0, 1.2fr)',
              gap: '3rem',
              alignItems: 'start'
            }}
          >
            <div>
              <span className="eyebrow" style={{ marginBottom: '0.5rem' }}>About Destination</span>
              <h2 className="editorial-title-section" style={{ marginBottom: '1.25rem' }}>
                Experience the magic of {city.name}
              </h2>
              <p className="lead-text" style={{ lineHeight: 1.8, marginBottom: '1.5rem' }}>
                {city.description}
              </p>
            </div>

            <div className="card" style={{ padding: '2rem', backgroundColor: 'var(--bg-secondary)' }}>
              <h3 className="editorial-title-card" style={{ fontSize: '1.2rem', marginBottom: '1.25rem' }}>
                Key Sights & Experiences
              </h3>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {city.highlights.map((h) => (
                  <li key={h} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                    <span
                      style={{
                        width: 6,
                        height: 6,
                        borderRadius: '50%',
                        backgroundColor: 'var(--accent-primary)',
                        flexShrink: 0
                      }}
                    />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Activities & Attractions Section */}
      <section style={{ padding: '3.5rem 0', backgroundColor: 'var(--bg-secondary)' }}>
        <div className="container">
          <div style={{ marginBottom: '2rem' }}>
            <span className="eyebrow" style={{ marginBottom: '0.4rem' }}>Itinerary Builder</span>
            <h2 className="editorial-title-section">Things to Do in {city.name}</h2>
            <p className="lead-text" style={{ maxWidth: '620px', marginTop: '0.4rem' }}>
              Select activities, culinary tastings, and scenic tours to include in your customized trip.
            </p>
          </div>

          {/* Filter Bar */}
          <ActivityFilterBar
            categories={categories}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            searchQuery={activitySearch}
            onSearchChange={setActivitySearch}
            totalActivities={filteredActivities.length}
          />

          {/* Activities Grid */}
          {filteredActivities.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--text-muted)' }}>
              <p>No activities match your criteria. Try resetting the filters.</p>
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))',
                gap: '1.5rem'
              }}
            >
              {filteredActivities.map((act) => (
                <ActivityCard
                  key={act.id}
                  activity={act}
                  onAddClick={(item) => setSelectedActivity(item)}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Add To Itinerary Modal */}
      {selectedActivity && (
        <AddToItineraryModal
          activity={selectedActivity}
          onClose={() => setSelectedActivity(null)}
          onSuccess={handleActivityScheduled}
          onTriggerCreateTrip={(targetCityId) => {
            setSelectedActivity(null);
            if (onOpenCreateTrip) {
              onOpenCreateTrip(targetCityId);
            } else {
              navigate(`/trips?action=create&cityId=${targetCityId}`);
            }
          }}
        />
      )}

      {/* Full Photo Gallery Modal */}
      <GalleryModal
        city={city}
        isOpen={galleryOpen}
        onClose={() => setGalleryOpen(false)}
      />
    </div>
  );
};

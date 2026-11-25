import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar,
  MapPin,
  Plus,
  Trash2,
  ArrowRight,
  RotateCcw,
  CheckCircle2,
  Users,
  LayoutGrid
} from 'lucide-react';
import { useTrip } from '../context/TripContext';
import { useCurrency } from '../context/CurrencyContext';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';

interface TripsPageProps {
  onOpenCreateTrip?: () => void;
}

export const TripsPage: React.FC<TripsPageProps> = ({ onOpenCreateTrip }) => {
  const navigate = useNavigate();
  const { trips, deleteTrip, resetDemoData, loading } = useTrip();
  const { formatPrice } = useCurrency();
  const [resetting, setResetting] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const handleDelete = async (e: React.MouseEvent, tripId: string, tripTitle: string) => {
    e.stopPropagation();
    if (confirm(`Are you sure you want to delete "${tripTitle}"?`)) {
      await deleteTrip(tripId);
      setToastMsg(`Deleted "${tripTitle}"`);
      setTimeout(() => setToastMsg(null), 3000);
    }
  };

  const handleResetData = async () => {
    if (confirm('Reset your trips back to the curated sample itineraries?')) {
      setResetting(true);
      await resetDemoData();
      setResetting(false);
      setToastMsg('Reset trips to sample itineraries!');
      setTimeout(() => setToastMsg(null), 3000);
    }
  };

  return (
    <div style={{ padding: '3rem 0 6rem 0' }}>
      <div className="container">
        {/* Toast Feedback */}
        {toastMsg && (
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
              border: '1px solid var(--border-dark)'
            }}
          >
            <CheckCircle2 size={16} color="#4ADE80" />
            <span>{toastMsg}</span>
          </div>
        )}

        {/* Page Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            marginBottom: '3rem',
            flexWrap: 'wrap',
            gap: '1.5rem'
          }}
        >
          <div>
            <span className="eyebrow" style={{ marginBottom: '0.4rem' }}>
              Trip Itineraries
            </span>
            <h1 className="editorial-title-page">My Travel Plans</h1>
            <p className="lead-text" style={{ maxWidth: '600px', marginTop: '0.5rem' }}>
              Manage your upcoming multi-destination itineraries, schedule day-by-day activities, and share memorable journeys.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
            {/* View Switcher */}
            <div
              style={{
                display: 'inline-flex',
                backgroundColor: 'var(--bg-secondary)',
                borderRadius: 'var(--radius-full)',
                padding: '0.25rem',
                border: '1px solid var(--border-light)'
              }}
            >
              <button
                type="button"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.45rem 0.9rem',
                  borderRadius: 'var(--radius-full)',
                  fontSize: '0.8125rem',
                  fontWeight: 700,
                  fontFamily: 'var(--font-display)',
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--accent-primary)',
                  boxShadow: 'var(--shadow-xs)',
                  cursor: 'default'
                }}
              >
                <LayoutGrid size={15} />
                <span>Grid View</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/calendar')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.45rem 0.9rem',
                  borderRadius: 'var(--radius-full)',
                  fontSize: '0.8125rem',
                  fontWeight: 600,
                  fontFamily: 'var(--font-display)',
                  color: 'var(--text-secondary)',
                  cursor: 'pointer'
                }}
              >
                <Calendar size={15} />
                <span>Calendar View</span>
              </button>
            </div>

            <Button
              variant="secondary"
              icon={<RotateCcw size={15} />}
              loading={resetting}
              onClick={handleResetData}
            >
              Reset Demo
            </Button>

            <Button
              variant="primary"
              icon={<Plus size={16} />}
              onClick={onOpenCreateTrip || (() => {})}
            >
              Plan a New Trip
            </Button>
          </div>
        </div>

        {/* Trips List / Grid */}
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
            <p className="text-sm">Loading itineraries...</p>
          </div>
        ) : trips.length === 0 ? (
          <div
            className="card"
            style={{
              textAlign: 'center',
              padding: '5rem 2rem',
              maxWidth: '560px',
              margin: '2rem auto'
            }}
          >
            <h3 className="editorial-title-card" style={{ marginBottom: '0.5rem' }}>
              No trips planned yet
            </h3>
            <p className="text-sm text-secondary" style={{ marginBottom: '1.5rem' }}>
              Ready to start your next adventure? Choose your starting destination and build a day-by-day itinerary.
            </p>
            <Button
              variant="primary"
              icon={<Plus size={16} />}
              onClick={onOpenCreateTrip || (() => {})}
            >
              Create Your First Itinerary
            </Button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '2rem' }}>
            {trips.map((trip) => {
              const daysCount = Math.max(1, trip.itineraryDays.length);
              const activityCount = trip.itineraryDays.reduce((acc, d) => acc + d.activities.length, 0);

              // Calculate total budget estimate
              const activitiesCost = trip.itineraryDays.reduce(
                (acc, day) => acc + day.activities.reduce((sum, act) => sum + (act.costUSD || 0), 0),
                0
              );
              const totalEstUSD =
                activitiesCost +
                (trip.customCosts?.accommodationPerNightUSD || 140) * Math.max(1, daysCount - 1) +
                (trip.customCosts?.foodPerDayUSD || 60) * daysCount * trip.travelersCount +
                (trip.customCosts?.transportUSD || 150) +
                (trip.customCosts?.otherUSD || 50);

              return (
                <div
                  key={trip.id}
                  className="card card-hover"
                  style={{
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    cursor: 'pointer'
                  }}
                  onClick={() => navigate(`/trip/${trip.id}`)}
                >
                  {/* Photo Header */}
                  <div style={{ position: 'relative', height: '190px' }}>
                    <img
                      src={trip.coverImage}
                      alt={trip.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        background: 'linear-gradient(to top, rgba(17, 19, 23, 0.75) 0%, rgba(17, 19, 23, 0.1) 60%)'
                      }}
                    />

                    {/* Top Badges */}
                    <div style={{ position: 'absolute', top: 12, left: 12, display: 'flex', gap: '0.4rem' }}>
                      <Badge variant="dark" icon={<Calendar size={11} />}>
                        {daysCount} Days
                      </Badge>
                      <Badge variant="dark" icon={<Users size={11} />}>
                        {trip.travelersCount}
                      </Badge>
                    </div>

                    {/* Delete Action Top Right */}
                    <button
                      type="button"
                      onClick={(e) => handleDelete(e, trip.id, trip.title)}
                      style={{
                        position: 'absolute',
                        top: 12,
                        right: 12,
                        width: 32,
                        height: 32,
                        borderRadius: '50%',
                        backgroundColor: 'rgba(17, 19, 23, 0.65)',
                        backdropFilter: 'blur(4px)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'rgba(255, 255, 255, 0.85)',
                        border: 'none',
                        cursor: 'pointer',
                        transition: 'color 0.15s ease'
                      }}
                      aria-label={`Delete ${trip.title}`}
                    >
                      <Trash2 size={15} />
                    </button>

                    {/* Destinations sequence on photo bottom */}
                    <div
                      style={{
                        position: 'absolute',
                        bottom: 10,
                        left: 12,
                        right: 12,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                        color: '#FFFFFF',
                        fontSize: '0.75rem',
                        fontWeight: 600
                      }}
                    >
                      <MapPin size={13} color="var(--accent-primary)" />
                      <span style={{ textShadow: '0 1px 3px rgba(0,0,0,0.6)' }}>
                        {trip.cities.map((c) => c.cityName).join(' → ')}
                      </span>
                    </div>
                  </div>

                  {/* Card Content */}
                  <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', flex: 1 }}>
                    <h3 className="editorial-title-card" style={{ fontSize: '1.15rem', marginBottom: '0.35rem' }}>
                      {trip.title}
                    </h3>

                    <p
                      className="text-xs text-secondary"
                      style={{
                        marginBottom: '1.25rem',
                        lineHeight: 1.5,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden'
                      }}
                    >
                      {trip.description}
                    </p>

                    {/* Card Footer: Activities & Budget */}
                    <div
                      style={{
                        marginTop: 'auto',
                        paddingTop: '0.85rem',
                        borderTop: '1px solid var(--border-light)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between'
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '1.05rem', fontWeight: 700, fontFamily: 'var(--font-display)', color: 'var(--text-primary)' }}>
                          ~{formatPrice(totalEstUSD)}
                        </div>
                        <div className="text-xs text-muted">
                          {activityCount} {activityCount === 1 ? 'activity' : 'activities'} scheduled
                        </div>
                      </div>

                      <Button
                        variant="secondary"
                        size="sm"
                        icon={<ArrowRight size={14} />}
                        iconPosition="right"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/trip/${trip.id}`);
                        }}
                      >
                        Open Planner
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

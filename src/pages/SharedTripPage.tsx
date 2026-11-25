import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Calendar,
  MapPin,
  Users,
  Copy,
  Printer,
  CheckCircle2,
  Share2
} from 'lucide-react';
import { tripService } from '../services';
import type { Trip } from '../types';
import { useCurrency } from '../context/CurrencyContext';
import { useTrip } from '../context/TripContext';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';

export const SharedTripPage: React.FC = () => {
  const { shareCode } = useParams<{ shareCode: string }>();
  const navigate = useNavigate();
  const { formatPrice } = useCurrency();
  const { createTrip } = useTrip();

  const [trip, setTrip] = useState<Trip | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [cloning, setCloning] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  useEffect(() => {
    if (!shareCode) return;
    setLoading(true);
    tripService.getTripByShareCode(shareCode).then((res) => {
      setTrip(res);
      setLoading(false);
    });
  }, [shareCode]);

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
        <p className="text-sm">Loading shared travel itinerary...</p>
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="container" style={{ padding: '6rem 0', textAlign: 'center' }}>
        <h2 style={{ marginBottom: '1rem' }}>Itinerary Not Found</h2>
        <p className="text-sm text-secondary" style={{ marginBottom: '1.5rem' }}>
          We could not find a shared trip matching code <code>{shareCode}</code>.
        </p>
        <Button variant="secondary" onClick={() => navigate('/explore')}>
          Explore Other Destinations
        </Button>
      </div>
    );
  }

  const daysCount = Math.max(1, trip.itineraryDays.length);
  const totalActivitiesCost = trip.itineraryDays.reduce(
    (acc, day) => acc + day.activities.reduce((sum, act) => sum + (act.costUSD || 0), 0),
    0
  );
  const accommodationTotal =
    (trip.customCosts?.accommodationPerNightUSD || 140) * Math.max(1, daysCount - 1);
  const foodTotal = (trip.customCosts?.foodPerDayUSD || 60) * daysCount * trip.travelersCount;
  const transportTotal = trip.customCosts?.transportUSD || 150;
  const grandTotal = totalActivitiesCost + accommodationTotal + foodTotal + transportTotal;

  // Duplicate / Clone trip to user's collection
  const handleCloneTrip = async () => {
    setCloning(true);
    try {
      const cloned = await createTrip({
        title: `Copy of ${trip.title}`,
        initialCityId: trip.cities[0]?.cityId || 'paris',
        startDate: trip.startDate,
        endDate: trip.endDate,
        travelersCount: trip.travelersCount,
        currency: trip.currency,
        coverImage: trip.coverImage
      });

      // Populate cloned trip with the shared trip's full days and cities
      cloned.cities = [...trip.cities];
      cloned.itineraryDays = [...trip.itineraryDays];
      cloned.customCosts = { ...trip.customCosts };

      navigate(`/trip/${cloned.id}`);
    } catch (e) {
      console.error(e);
    } finally {
      setCloning(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 3000);
  };

  return (
    <div style={{ paddingBottom: '6rem' }}>
      {/* Read-Only Banner Notice */}
      <div
        style={{
          backgroundColor: 'var(--bg-dark)',
          color: '#FFFFFF',
          padding: '0.75rem 0',
          borderBottom: '1px solid var(--border-dark)',
          fontSize: '0.8125rem'
        }}
      >
        <div
          className="container"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.75rem'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Share2 size={14} color="var(--accent-primary)" />
            <span>
              You are viewing a shared travel showcase: <strong>{trip.title}</strong>
            </span>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              type="button"
              onClick={handleCopyLink}
              style={{
                color: 'rgba(255, 255, 255, 0.8)',
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                fontSize: '0.75rem',
                display: 'flex',
                alignItems: 'center',
                gap: '3px'
              }}
            >
              {copiedLink ? <CheckCircle2 size={12} color="#4ADE80" /> : <Copy size={12} />}
              {copiedLink ? 'Link Copied' : 'Copy Link'}
            </button>
            <span style={{ opacity: 0.4 }}>•</span>
            <button
              type="button"
              onClick={handlePrint}
              style={{
                color: 'rgba(255, 255, 255, 0.8)',
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                fontSize: '0.75rem',
                display: 'flex',
                alignItems: 'center',
                gap: '3px'
              }}
            >
              <Printer size={12} /> Print Itinerary
            </button>
          </div>
        </div>
      </div>

      {/* Hero Showcase Banner */}
      <section
        style={{
          position: 'relative',
          minHeight: '400px',
          display: 'flex',
          alignItems: 'flex-end',
          color: '#FFFFFF',
          overflow: 'hidden',
          backgroundColor: '#111317'
        }}
      >
        <img
          src={trip.coverImage}
          alt={trip.title}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            filter: 'brightness(0.75)'
          }}
        />
        <div style={{ position: 'absolute', inset: 0, background: 'var(--overlay-hero)' }} />

        <div className="container" style={{ position: 'relative', zIndex: 10, paddingBottom: '3rem', paddingTop: '3rem' }}>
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
                <Badge variant="dark" icon={<Calendar size={12} />}>
                  {trip.startDate} → {trip.endDate} ({daysCount} Days)
                </Badge>
                <Badge variant="dark" icon={<MapPin size={12} />}>
                  {trip.cities.map((c) => c.cityName).join(' → ')}
                </Badge>
                <Badge variant="dark" icon={<Users size={12} />}>
                  {trip.travelersCount} {trip.travelersCount === 1 ? 'Traveler' : 'Travelers'}
                </Badge>
                <Badge variant="gold">
                  Est. Total: {formatPrice(grandTotal)}
                </Badge>
              </div>

              <h1 className="editorial-title-hero" style={{ marginBottom: '0.5rem' }}>
                {trip.title}
              </h1>

              <p className="lead-text-light" style={{ maxWidth: '640px', opacity: 0.95 }}>
                {trip.description}
              </p>
            </div>

            {/* CTA: Clone this Itinerary */}
            <div>
              <Button
                variant="primary"
                size="lg"
                loading={cloning}
                icon={<Copy size={16} />}
                onClick={handleCloneTrip}
              >
                Duplicate to My Trips & Customize
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Shared Content */}
      <div className="container" style={{ paddingTop: '3.5rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2.5rem' }}>
          {/* Left: Day-by-Day Timeline */}
          <div style={{ gridColumn: 'span 2' }}>
            <div style={{ marginBottom: '2rem' }}>
              <span className="eyebrow" style={{ marginBottom: '0.35rem' }}>
                Day-by-Day Schedule
              </span>
              <h2 className="editorial-title-section">Complete Itinerary Plan</h2>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {trip.itineraryDays.map((day) => (
                <div
                  key={day.id}
                  className="card"
                  style={{
                    padding: '1.5rem',
                    border: '1px solid var(--border-light)'
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: '1rem',
                      paddingBottom: '0.75rem',
                      borderBottom: '1px solid var(--border-light)'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <span
                        style={{
                          backgroundColor: 'var(--accent-primary)',
                          color: '#FFFFFF',
                          padding: '3px 8px',
                          borderRadius: 'var(--radius-xs)',
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          fontFamily: 'var(--font-display)'
                        }}
                      >
                        DAY {day.dayNumber}
                      </span>
                      <h3 style={{ fontSize: '1.15rem', fontWeight: 700, fontFamily: 'var(--font-serif)', margin: 0 }}>
                        {day.cityName} — <span style={{ fontWeight: 400, fontSize: '0.95rem' }}>{day.date}</span>
                      </h3>
                    </div>

                    <span className="text-xs text-secondary">
                      {day.activities.length} {day.activities.length === 1 ? 'activity' : 'activities'}
                    </span>
                  </div>

                  {day.notes && (
                    <div
                      style={{
                        backgroundColor: 'var(--bg-secondary)',
                        padding: '0.5rem 0.85rem',
                        borderRadius: 'var(--radius-xs)',
                        fontSize: '0.8125rem',
                        marginBottom: '1rem',
                        color: 'var(--text-secondary)'
                      }}
                    >
                      {day.notes}
                    </div>
                  )}

                  {/* Activities list */}
                  {day.activities.length === 0 ? (
                    <p className="text-xs text-muted">Free day for leisure and self-guided exploration.</p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                      {day.activities.map((act) => (
                        <div
                          key={act.id}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '0.75rem 1rem',
                            backgroundColor: 'var(--bg-secondary)',
                            borderRadius: 'var(--radius-sm)',
                            border: '1px solid var(--border-light)'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <span
                              style={{
                                backgroundColor: 'var(--bg-surface)',
                                color: 'var(--text-primary)',
                                padding: '2px 6px',
                                borderRadius: 'var(--radius-xs)',
                                fontSize: '0.75rem',
                                fontWeight: 700,
                                fontFamily: 'var(--font-display)'
                              }}
                            >
                              {act.time || 'All Day'}
                            </span>
                            <div>
                              <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{act.name}</div>
                              {act.notes && (
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                                  {act.notes}
                                </div>
                              )}
                            </div>
                          </div>

                          <span style={{ fontWeight: 700, fontSize: '0.875rem', fontFamily: 'var(--font-display)' }}>
                            {act.costUSD === 0 ? 'Free' : formatPrice(act.costUSD)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Right: Budget & Summary Overview */}
          <div>
            <div
              className="card"
              style={{
                padding: '1.5rem',
                position: 'sticky',
                top: 'calc(var(--navbar-height) + 1.5rem)',
                display: 'flex',
                flexDirection: 'column',
                gap: '1.25rem'
              }}
            >
              <div>
                <span className="eyebrow" style={{ fontSize: '0.65rem', marginBottom: '0.25rem' }}>
                  Trip Financials
                </span>
                <h3 className="editorial-title-card" style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>
                  Estimated Expenses
                </h3>
                <div style={{ fontSize: '2.2rem', fontWeight: 700, fontFamily: 'var(--font-display)', color: 'var(--accent-primary)' }}>
                  {formatPrice(grandTotal)}
                </div>
                <span className="text-xs text-secondary">
                  ~{formatPrice(Math.round(grandTotal / daysCount))} / day
                </span>
              </div>

              <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8125rem' }}>
                  <span className="text-secondary">Activities:</span>
                  <strong>{formatPrice(totalActivitiesCost)}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8125rem' }}>
                  <span className="text-secondary">Accommodation ({Math.max(1, daysCount - 1)} nights):</span>
                  <strong>{formatPrice(accommodationTotal)}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8125rem' }}>
                  <span className="text-secondary">Food & Dining ({daysCount} days):</span>
                  <strong>{formatPrice(foodTotal)}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8125rem' }}>
                  <span className="text-secondary">Transit & Transfers:</span>
                  <strong>{formatPrice(transportTotal)}</strong>
                </div>
              </div>

              <Button
                variant="primary"
                size="md"
                loading={cloning}
                icon={<Copy size={16} />}
                onClick={handleCloneTrip}
              >
                Clone Itinerary to My Trips
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

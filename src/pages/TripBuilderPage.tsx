import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Calendar,
  DollarSign,
  Clock,
  MapPin,
  CheckCircle2,
  Copy
} from 'lucide-react';
import { useTrip } from '../context/TripContext';
import { useCurrency } from '../context/CurrencyContext';
import { TripHeaderBanner } from '../components/itinerary/TripHeaderBanner';
import { DayScheduleCard } from '../components/itinerary/DayScheduleCard';
import { CityRouteManager } from '../components/itinerary/CityRouteManager';
import { EditTripModal } from '../components/itinerary/EditTripModal';
import { BudgetBreakdownView } from '../components/budget/BudgetBreakdownView';
import { Modal } from '../components/common/Modal';
import { Button } from '../components/common/Button';

export const TripBuilderPage: React.FC = () => {
  const { tripId } = useParams<{ tripId: string }>();
  const navigate = useNavigate();
  const { trips, loadTripById, updateTrip, addActivityToDay, removeActivityFromDay, updateActivityInDay } = useTrip();
  const { formatPrice } = useCurrency();

  const [activeTab, setActiveTab] = useState<'itinerary' | 'route' | 'budget' | 'timeline'>('itinerary');
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [copiedToast, setCopiedToast] = useState(false);

  // Find trip from state or load
  const trip = trips.find((t) => t.id === tripId) || null;

  useEffect(() => {
    if (tripId && !trip) {
      loadTripById(tripId);
    }
  }, [tripId, trip, loadTripById]);

  if (!trip) {
    return (
      <div className="container" style={{ padding: '6rem 0', textAlign: 'center' }}>
        <h2 style={{ marginBottom: '1rem' }}>Trip Not Found</h2>
        <p className="text-secondary text-sm" style={{ marginBottom: '1.5rem' }}>
          This itinerary could not be located in your local storage.
        </p>
        <Button variant="secondary" onClick={() => navigate('/trips')}>
          Back to My Trips
        </Button>
      </div>
    );
  }

  // Budget calculations
  const totalDays = Math.max(1, trip.itineraryDays.length);
  const totalActivitiesCost = trip.itineraryDays.reduce(
    (acc, day) => acc + day.activities.reduce((sum, act) => sum + (act.costUSD || 0), 0),
    0
  );
  const accommodationTotal =
    (trip.customCosts?.accommodationPerNightUSD || 140) * Math.max(1, totalDays - 1);
  const foodTotal = (trip.customCosts?.foodPerDayUSD || 60) * totalDays * trip.travelersCount;
  const transportTotal = trip.customCosts?.transportUSD || 150;
  const otherTotal = trip.customCosts?.otherUSD || 50;
  const grandTotal = totalActivitiesCost + accommodationTotal + foodTotal + transportTotal + otherTotal;

  // Share Link URL
  const shareUrl = `${window.location.origin}/share/${trip.shareCode || 'GT-EURO-9021'}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopiedToast(true);
    setTimeout(() => setCopiedToast(false), 3000);
  };

  const handleDayNotesUpdate = async (dayId: string, notes: string) => {
    const updatedDays = trip.itineraryDays.map((d) => (d.id === dayId ? { ...d, notes } : d));
    await updateTrip({ ...trip, itineraryDays: updatedDays });
  };

  const tabs: { id: 'itinerary' | 'route' | 'budget' | 'timeline'; label: string; icon: React.ReactNode }[] = [
    { id: 'itinerary', label: 'Day-by-Day Itinerary', icon: <Calendar size={15} /> },
    { id: 'route', label: 'Cities & Route', icon: <MapPin size={15} /> },
    { id: 'budget', label: 'Budget Breakdown', icon: <DollarSign size={15} /> },
    { id: 'timeline', label: 'Timeline View', icon: <Clock size={15} /> }
  ];

  return (
    <div style={{ paddingBottom: '6rem' }}>
      {/* Header Banner */}
      <TripHeaderBanner
        trip={trip}
        onEditTrip={() => setEditModalOpen(true)}
        onAddCity={() => setActiveTab('route')}
        onShare={() => setShareModalOpen(true)}
        grandTotal={grandTotal}
      />

      {/* Main Builder Container */}
      <div className="container" style={{ paddingTop: '2.5rem' }}>
        {/* Navigation Tabs */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            borderBottom: '1px solid var(--border-light)',
            paddingBottom: '0.5rem',
            marginBottom: '2.5rem',
            overflowX: 'auto'
          }}
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.65rem 1.25rem',
                  borderRadius: 'var(--radius-full)',
                  fontFamily: 'var(--font-display)',
                  fontSize: '0.875rem',
                  fontWeight: isActive ? 700 : 500,
                  backgroundColor: isActive ? 'var(--bg-dark)' : 'transparent',
                  color: isActive ? '#FFFFFF' : 'var(--text-secondary)',
                  cursor: 'pointer',
                  border: 'none',
                  transition: 'all var(--transition-fast)',
                  flexShrink: 0
                }}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab 1: Day-by-Day Itinerary */}
        {activeTab === 'itinerary' && (
          <div style={{ maxWidth: '840px' }}>
            <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <span className="eyebrow" style={{ marginBottom: '0.35rem' }}>
                  Daily Schedule
                </span>
                <h2 className="editorial-title-section">Itinerary Days ({trip.itineraryDays.length})</h2>
              </div>

              <span className="text-xs text-secondary">
                All times and activities are synced automatically.
              </span>
            </div>

            {trip.itineraryDays.map((day) => (
              <DayScheduleCard
                key={day.id}
                day={day}
                onAddActivity={async (dayId, act) => {
                  await addActivityToDay(trip.id, dayId, act);
                }}
                onRemoveActivity={async (dayId, actId) => {
                  await removeActivityFromDay(trip.id, dayId, actId);
                }}
                onUpdateActivity={async (dayId, act) => {
                  await updateActivityInDay(trip.id, dayId, act);
                }}
                onUpdateDayNotes={handleDayNotesUpdate}
              />
            ))}
          </div>
        )}

        {/* Tab 2: Cities & Route Manager */}
        {activeTab === 'route' && (
          <CityRouteManager
            trip={trip}
            onUpdateTrip={(updated) => updateTrip(updated)}
          />
        )}

        {/* Tab 3: Interactive Budget Breakdown View */}
        {activeTab === 'budget' && (
          <BudgetBreakdownView
            trip={trip}
            onUpdateTrip={(updated) => updateTrip(updated)}
          />
        )}

        {/* Tab 4: Timeline View */}
        {activeTab === 'timeline' && (
          <div style={{ maxWidth: '820px' }}>
            <div style={{ marginBottom: '2rem' }}>
              <span className="eyebrow" style={{ marginBottom: '0.35rem' }}>
                Chronological Schedule
              </span>
              <h2 className="editorial-title-section">Trip Timeline</h2>
            </div>

            <div style={{ position: 'relative', paddingLeft: '2rem' }}>
              {/* Vertical line */}
              <div
                style={{
                  position: 'absolute',
                  left: '11px',
                  top: '10px',
                  bottom: '20px',
                  width: '2px',
                  backgroundColor: 'var(--border-light)'
                }}
              />

              {trip.itineraryDays.map((day) => (
                <div key={day.id} style={{ marginBottom: '2.5rem', position: 'relative' }}>
                  {/* Circle dot on vertical line */}
                  <div
                    style={{
                      position: 'absolute',
                      left: '-2rem',
                      top: '4px',
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      backgroundColor: 'var(--accent-primary)',
                      color: '#FFFFFF',
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    {day.dayNumber}
                  </div>

                  <div style={{ marginBottom: '0.75rem' }}>
                    <h3 style={{ fontSize: '1.15rem', fontWeight: 700, fontFamily: 'var(--font-serif)' }}>
                      Day {day.dayNumber} — {day.cityName}
                    </h3>
                    <span className="text-xs text-secondary">{day.date}</span>
                  </div>

                  {day.activities.length === 0 ? (
                    <p className="text-xs text-muted">No scheduled activities for this day.</p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      {day.activities.map((act) => (
                        <div
                          key={act.id}
                          style={{
                            padding: '0.75rem 1rem',
                            backgroundColor: 'var(--bg-secondary)',
                            borderRadius: 'var(--radius-sm)',
                            border: '1px solid var(--border-light)',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <span style={{ fontWeight: 700, fontSize: '0.8125rem', color: 'var(--accent-primary)' }}>
                              {act.time || 'Day'}
                            </span>
                            <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>{act.name}</span>
                          </div>
                          <span style={{ fontSize: '0.8125rem', fontWeight: 600 }}>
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
        )}
      </div>

      {/* Edit Trip Modal */}
      <EditTripModal
        trip={trip}
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        onSave={async (updated) => {
          await updateTrip(updated);
        }}
      />

      {/* Share Itinerary Modal */}
      <Modal
        isOpen={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        title="Share Your Trip"
        subtitle="Anyone with this link can view this curated itinerary in a read-only showcase."
        maxWidth="500px"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <label className="text-xs font-semibold text-secondary" style={{ display: 'block', marginBottom: '0.4rem' }}>
              Public Share Link
            </label>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input
                type="text"
                readOnly
                value={shareUrl}
                style={{
                  flex: 1,
                  padding: '0.65rem 0.85rem',
                  backgroundColor: 'var(--bg-secondary)',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.8125rem',
                  border: '1px solid var(--border-light)',
                  color: 'var(--text-primary)'
                }}
              />
              <Button
                variant="primary"
                size="sm"
                icon={copiedToast ? <CheckCircle2 size={15} /> : <Copy size={15} />}
                onClick={handleCopyLink}
              >
                {copiedToast ? 'Copied!' : 'Copy'}
              </Button>
            </div>
          </div>

          <div
            style={{
              padding: '0.85rem',
              backgroundColor: 'var(--bg-secondary)',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.8125rem',
              color: 'var(--text-secondary)'
            }}
          >
            <strong>Share Code:</strong> <code>{trip.shareCode || 'GT-EURO-9021'}</code>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button variant="secondary" onClick={() => setShareModalOpen(false)}>
              Done
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

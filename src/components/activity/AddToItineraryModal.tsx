import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { useTrip } from '../../context/TripContext';
import { useCurrency } from '../../context/CurrencyContext';
import type { Activity } from '../../types';
import { Clock, Calendar, DollarSign, CheckCircle2, Plus } from 'lucide-react';

interface AddToItineraryModalProps {
  activity: Activity | null;
  onClose: () => void;
  onSuccess: (tripTitle: string, activityName: string) => void;
  onTriggerCreateTrip: (cityId: string) => void;
}

export const AddToItineraryModal: React.FC<AddToItineraryModalProps> = ({
  activity,
  onClose,
  onSuccess,
  onTriggerCreateTrip
}) => {
  const { trips, addActivityToDay } = useTrip();
  const { formatPrice } = useCurrency();

  const [targetTripId, setTargetTripId] = useState<string>('');
  const [targetDayId, setTargetDayId] = useState<string>('');
  const [scheduledTime, setScheduledTime] = useState<string>('10:00');
  const [customNotes, setCustomNotes] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  // Initialize selected trip and day
  useEffect(() => {
    if (trips.length > 0) {
      // Find a trip that already has this city, or fallback to first trip
      const matchingTrip = activity
        ? trips.find((t) => t.cities.some((c) => c.cityId === activity.cityId)) || trips[0]
        : trips[0];

      setTargetTripId(matchingTrip.id);
      if (matchingTrip.itineraryDays.length > 0) {
        // If city matches a day, select that day
        const matchingDay = activity
          ? matchingTrip.itineraryDays.find((d) => d.cityId === activity.cityId) ||
            matchingTrip.itineraryDays[0]
          : matchingTrip.itineraryDays[0];
        setTargetDayId(matchingDay.id);
      }
    }
  }, [trips, activity]);

  if (!activity) return null;

  const currentSelectedTrip = trips.find((t) => t.id === targetTripId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetTripId || !targetDayId) return;

    setLoading(true);
    try {
      await addActivityToDay(targetTripId, targetDayId, {
        activityId: activity.id,
        name: activity.name,
        category: activity.category,
        time: scheduledTime,
        durationHours: activity.durationHours ?? 1,
        costUSD: activity.costUSD ?? 0,
        notes: customNotes.trim() || activity.description
      });

      onSuccess(currentSelectedTrip?.title || 'Trip', activity.name);
      onClose();
    } catch (err) {
      console.error('Error adding activity to day', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={!!activity}
      onClose={onClose}
      title="Add to Itinerary"
      subtitle={`Schedule "${activity.name}" into your trip plan.`}
      maxWidth="520px"
    >
      {/* Activity Preview Summary Card */}
      <div
        style={{
          display: 'flex',
          gap: '1rem',
          backgroundColor: 'var(--bg-secondary)',
          borderRadius: 'var(--radius-md)',
          padding: '0.85rem',
          marginBottom: '1.5rem',
          border: '1px solid var(--border-light)'
        }}
      >
        <img
          src={activity.image}
          alt={activity.name}
          onError={(e) => {
            (e.target as HTMLImageElement).src =
              'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=400&q=80';
          }}
          style={{
            width: 70,
            height: 70,
            borderRadius: 'var(--radius-sm)',
            objectFit: 'cover',
            flexShrink: 0
          }}
        />
        <div style={{ flex: 1 }}>
          <h4 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: '0.25rem' }}>
            {activity.name}
          </h4>
          <div style={{ display: 'flex', gap: '1rem', fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
              <Clock size={13} />{' '}
              {activity.durationHours !== undefined && activity.durationHours > 0
                ? `${activity.durationHours} hrs`
                : 'Duration unavailable'}
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '3px', fontWeight: 600, color: 'var(--text-primary)' }}>
              <DollarSign size={13} />{' '}
              {activity.costUSD === undefined || activity.costUSD === null
                ? 'Price unavailable'
                : activity.costUSD === 0
                ? 'Free'
                : formatPrice(activity.costUSD)}
            </span>
          </div>
        </div>
      </div>

      {trips.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '1rem 0' }}>
          <p className="text-sm text-secondary" style={{ marginBottom: '1.25rem' }}>
            You haven't created any trips yet. Create a new trip to start scheduling activities!
          </p>
          <Button
            variant="primary"
            icon={<Plus size={16} />}
            onClick={() => {
              onClose();
              onTriggerCreateTrip(activity.cityId);
            }}
          >
            Create New Trip for this Activity
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Trip Selector */}
          <div>
            <label
              htmlFor="target-trip"
              style={{
                display: 'block',
                fontFamily: 'var(--font-display)',
                fontSize: '0.8125rem',
                fontWeight: 600,
                color: 'var(--text-secondary)',
                marginBottom: '0.4rem'
              }}
            >
              Select Trip
            </label>
            <select
              id="target-trip"
              value={targetTripId}
              onChange={(e) => {
                const newId = e.target.value;
                setTargetTripId(newId);
                const t = trips.find((item) => item.id === newId);
                if (t && t.itineraryDays.length > 0) {
                  setTargetDayId(t.itineraryDays[0].id);
                }
              }}
              style={{
                width: '100%',
                padding: '0.65rem 0.85rem',
                backgroundColor: 'var(--bg-secondary)',
                border: '1px solid var(--border-light)',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.875rem'
              }}
            >
              {trips.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title} ({t.startDate} → {t.endDate})
                </option>
              ))}
            </select>
          </div>

          {/* Day Selector */}
          <div>
            <label
              htmlFor="target-day"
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
              <Calendar size={13} /> Select Itinerary Day
            </label>
            <select
              id="target-day"
              value={targetDayId}
              onChange={(e) => setTargetDayId(e.target.value)}
              style={{
                width: '100%',
                padding: '0.65rem 0.85rem',
                backgroundColor: 'var(--bg-secondary)',
                border: '1px solid var(--border-light)',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.875rem'
              }}
            >
              {currentSelectedTrip?.itineraryDays.map((d) => (
                <option key={d.id} value={d.id}>
                  Day {d.dayNumber} — {d.cityName} ({d.date})
                </option>
              ))}
            </select>
          </div>

          {/* Time Picker */}
          <div>
            <label
              htmlFor="activity-time"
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
              <Clock size={13} /> Scheduled Time
            </label>
            <input
              id="activity-time"
              type="time"
              value={scheduledTime}
              onChange={(e) => setScheduledTime(e.target.value)}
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

          {/* Optional Notes */}
          <div>
            <label
              htmlFor="activity-notes"
              style={{
                display: 'block',
                fontFamily: 'var(--font-display)',
                fontSize: '0.8125rem',
                fontWeight: 600,
                color: 'var(--text-secondary)',
                marginBottom: '0.4rem'
              }}
            >
              Custom Notes (Optional)
            </label>
            <input
              id="activity-notes"
              type="text"
              placeholder="e.g. Advance tickets booked online, dress code"
              value={customNotes}
              onChange={(e) => setCustomNotes(e.target.value)}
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

          {/* Modal Actions */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
            <Button variant="ghost" type="button" onClick={onClose}>
              Cancel
            </Button>
            <Button
              variant="primary"
              type="submit"
              loading={loading}
              icon={<CheckCircle2 size={16} />}
            >
              Confirm & Schedule
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
};

import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import type { Trip } from '../../types';
import { Calendar, Users } from 'lucide-react';
import { CITIES_DATA } from '../../data/citiesData';
import { synchronizeTripRoute } from '../../utils/routeUtils';

interface EditTripModalProps {
  trip: Trip;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedTrip: Trip) => Promise<void>;
}

export const EditTripModal: React.FC<EditTripModalProps> = ({
  trip,
  isOpen,
  onClose,
  onSave
}) => {
  const [title, setTitle] = useState(trip.title);
  const [description, setDescription] = useState(trip.description);
  const [startDate, setStartDate] = useState(trip.startDate);
  const [travelersCount, setTravelersCount] = useState(trip.travelersCount);
  const [coverImage, setCoverImage] = useState(trip.coverImage);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Synchronize all cities and itinerary days with the new startDate
      const synced = synchronizeTripRoute(trip.cities, startDate, trip.itineraryDays, trip.id);

      const updatedTrip: Trip = {
        ...trip,
        title: title.trim(),
        description: description.trim(),
        startDate: synced.startDate,
        endDate: synced.endDate,
        travelersCount,
        coverImage,
        cities: synced.cities,
        itineraryDays: synced.itineraryDays,
        updatedAt: new Date().toISOString()
      };

      await onSave(updatedTrip);
      onClose();
    } catch (err) {
      console.error('Failed to update trip', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Edit Trip Details"
      subtitle="Update trip name, schedule dates, companions, or cover photo."
      maxWidth="540px"
    >
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {/* Title */}
        <div>
          <label className="text-xs font-semibold text-secondary" style={{ display: 'block', marginBottom: '0.35rem' }}>
            Trip Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            style={{
              width: '100%',
              padding: '0.65rem 0.85rem',
              backgroundColor: 'var(--bg-secondary)',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.9rem',
              border: '1px solid var(--border-light)'
            }}
          />
        </div>

        {/* Description */}
        <div>
          <label className="text-xs font-semibold text-secondary" style={{ display: 'block', marginBottom: '0.35rem' }}>
            Trip Notes / Description
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            style={{
              width: '100%',
              padding: '0.65rem 0.85rem',
              backgroundColor: 'var(--bg-secondary)',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.875rem',
              border: '1px solid var(--border-light)',
              resize: 'vertical'
            }}
          />
        </div>

        {/* Start Date */}
        <div>
          <label
            className="text-xs font-semibold text-secondary"
            style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.35rem' }}
          >
            <Calendar size={13} /> Trip Start Date
          </label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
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
            All city dates and scheduled days will automatically realign starting from this date.
          </span>
        </div>

        {/* Travelers Count */}
        <div>
          <label
            className="text-xs font-semibold text-secondary"
            style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.35rem' }}
          >
            <Users size={13} /> Travelers Count
          </label>
          <select
            value={travelersCount}
            onChange={(e) => setTravelersCount(Number(e.target.value))}
            style={{
              width: '100%',
              padding: '0.65rem 0.85rem',
              backgroundColor: 'var(--bg-secondary)',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.875rem',
              border: '1px solid var(--border-light)'
            }}
          >
            <option value={1}>1 Solo Explorer</option>
            <option value={2}>2 Travelers (Couple / Friends)</option>
            <option value={3}>3 Travelers</option>
            <option value={4}>4 Travelers (Small Group)</option>
            <option value={6}>6+ Travelers (Group / Family)</option>
          </select>
        </div>

        {/* Choose Cover Photo */}
        <div>
          <label className="text-xs font-semibold text-secondary" style={{ display: 'block', marginBottom: '0.5rem' }}>
            Choose Cover Photo
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem' }}>
            {CITIES_DATA.slice(0, 8).map((city) => (
              <div
                key={city.id}
                onClick={() => setCoverImage(city.heroImage)}
                style={{
                  height: '55px',
                  borderRadius: 'var(--radius-sm)',
                  overflow: 'hidden',
                  cursor: 'pointer',
                  border: `2px solid ${coverImage === city.heroImage ? 'var(--accent-primary)' : 'transparent'}`
                }}
              >
                <img
                  src={city.heroImage}
                  alt={city.name}
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=400&q=80';
                  }}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
          <Button variant="ghost" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" loading={loading}>
            Save Changes
          </Button>
        </div>
      </form>
    </Modal>
  );
};

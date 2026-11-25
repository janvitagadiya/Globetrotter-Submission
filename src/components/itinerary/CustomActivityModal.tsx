import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import type { ActivityCategory, ItineraryActivity } from '../../types';
import { Plus } from 'lucide-react';

interface CustomActivityModalProps {
  isOpen: boolean;
  onClose: () => void;
  dayId: string;
  dayNumber: number;
  onAddCustomActivity: (dayId: string, activityData: Omit<ItineraryActivity, 'id'>) => Promise<void>;
}

export const CustomActivityModal: React.FC<CustomActivityModalProps> = ({
  isOpen,
  onClose,
  dayId,
  dayNumber,
  onAddCustomActivity
}) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<ActivityCategory>('sightseeing');
  const [time, setTime] = useState('14:00');
  const [durationHours, setDurationHours] = useState('2');
  const [costUSD, setCostUSD] = useState('0');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setLoading(true);
    try {
      await onAddCustomActivity(dayId, {
        name: name.trim(),
        category,
        time,
        durationHours: parseFloat(durationHours) || 1,
        costUSD: parseFloat(costUSD) || 0,
        notes: notes.trim(),
        isCustom: true
      });
      onClose();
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
      title={`Add Custom Activity to Day ${dayNumber}`}
      subtitle="Record a custom stop, reservation, flight transfer, or leisure time."
      maxWidth="520px"
    >
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {/* Name */}
        <div>
          <label className="text-xs font-semibold text-secondary" style={{ display: 'block', marginBottom: '0.35rem' }}>
            Activity / Event Name
          </label>
          <input
            type="text"
            placeholder="e.g. Flight from Paris to Amsterdam / Dinner at Trastevere"
            value={name}
            onChange={(e) => setName(e.target.value)}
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

        {/* Category & Time */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
          <div>
            <label className="text-xs font-semibold text-secondary" style={{ display: 'block', marginBottom: '0.35rem' }}>
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ActivityCategory)}
              style={{
                width: '100%',
                padding: '0.65rem 0.85rem',
                backgroundColor: 'var(--bg-secondary)',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.875rem',
                border: '1px solid var(--border-light)'
              }}
            >
              <option value="sightseeing">Sightseeing</option>
              <option value="culture">Culture & History</option>
              <option value="food">Food & Dining</option>
              <option value="nature">Nature & Outdoors</option>
              <option value="adventure">Adventure</option>
              <option value="entertainment">Entertainment</option>
              <option value="relaxation">Relaxation / Transit</option>
              <option value="shopping">Shopping</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-secondary" style={{ display: 'block', marginBottom: '0.35rem' }}>
              Time
            </label>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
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
          </div>
        </div>

        {/* Duration & Cost */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
          <div>
            <label className="text-xs font-semibold text-secondary" style={{ display: 'block', marginBottom: '0.35rem' }}>
              Duration (Hours)
            </label>
            <input
              type="number"
              step="0.5"
              min="0.5"
              value={durationHours}
              onChange={(e) => setDurationHours(e.target.value)}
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
          </div>

          <div>
            <label className="text-xs font-semibold text-secondary" style={{ display: 'block', marginBottom: '0.35rem' }}>
              Estimated Cost ($ USD)
            </label>
            <input
              type="number"
              min="0"
              value={costUSD}
              onChange={(e) => setCostUSD(e.target.value)}
              style={{
                width: '100%',
                padding: '0.65rem 0.85rem',
                backgroundColor: 'var(--bg-secondary)',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.875rem',
                border: '1px solid var(--border-light)'
              }}
            />
          </div>
        </div>

        {/* Notes */}
        <div>
          <label className="text-xs font-semibold text-secondary" style={{ display: 'block', marginBottom: '0.35rem' }}>
            Notes / Booking Reference (Optional)
          </label>
          <textarea
            placeholder="e.g. Booking ref #AB129, meet in hotel lobby at 13:45"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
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

        {/* Actions */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
          <Button variant="ghost" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" loading={loading} icon={<Plus size={15} />}>
            Add Custom Activity
          </Button>
        </div>
      </form>
    </Modal>
  );
};

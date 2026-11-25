import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { activityService } from '../../services';
import type { Activity, ItineraryActivity } from '../../types';
import { useCurrency } from '../../context/CurrencyContext';
import { Search, Plus, Check } from 'lucide-react';
import { Badge } from '../common/Badge';

interface AddActivityPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  dayId: string;
  dayNumber: number;
  cityId: string;
  cityName: string;
  onAddActivity: (dayId: string, activityData: Omit<ItineraryActivity, 'id'>) => Promise<void>;
}

export const AddActivityPickerModal: React.FC<AddActivityPickerModalProps> = ({
  isOpen,
  onClose,
  dayId,
  dayNumber,
  cityId,
  cityName,
  onAddActivity
}) => {
  const { formatPrice } = useCurrency();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);
  const [scheduledTime, setScheduledTime] = useState<string>('10:00');
  const [customNotes, setCustomNotes] = useState<string>('');
  const [search, setSearch] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen && cityId) {
      activityService.getActivitiesByCity(cityId).then((res) => {
        setActivities(res);
        if (res.length > 0) setSelectedActivity(res[0]);
      });
    }
  }, [isOpen, cityId]);

  if (!isOpen) return null;

  const filtered = activities.filter((a) =>
    a.name.toLowerCase().includes(search.toLowerCase()) ||
    a.category.toLowerCase().includes(search.toLowerCase())
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedActivity) return;

    setLoading(true);
    try {
      await onAddActivity(dayId, {
        activityId: selectedActivity.id,
        name: selectedActivity.name,
        category: selectedActivity.category,
        time: scheduledTime,
        durationHours: selectedActivity.durationHours ?? 1,
        costUSD: selectedActivity.costUSD ?? 0,
        notes: customNotes.trim() || selectedActivity.description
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
      title={`Add Activity to Day ${dayNumber}`}
      subtitle={`Choose from curated experiences in ${cityName}.`}
      maxWidth="600px"
    >
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {/* Search */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            backgroundColor: 'var(--bg-secondary)',
            borderRadius: 'var(--radius-sm)',
            padding: '0.5rem 0.75rem',
            gap: '0.5rem',
            border: '1px solid var(--border-light)'
          }}
        >
          <Search size={16} color="var(--text-muted)" />
          <input
            type="text"
            placeholder={`Search ${cityName} activities...`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              flex: 1,
              border: 'none',
              background: 'transparent',
              fontSize: '0.875rem',
              color: 'var(--text-primary)'
            }}
          />
        </div>

        {/* Activity Selection List */}
        <div
          style={{
            maxHeight: '220px',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem',
            padding: '2px'
          }}
        >
          {filtered.map((act) => {
            const isSelected = selectedActivity?.id === act.id;
            return (
              <div
                key={act.id}
                onClick={() => setSelectedActivity(act)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '0.65rem 0.85rem',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: isSelected ? 'var(--bg-secondary)' : 'var(--bg-surface)',
                  border: `1.5px solid ${isSelected ? 'var(--accent-primary)' : 'var(--border-light)'}`,
                  cursor: 'pointer',
                  transition: 'all var(--transition-fast)'
                }}
              >
                <img
                  src={act.image}
                  alt={act.name}
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=400&q=80';
                  }}
                  style={{ width: 44, height: 44, borderRadius: 'var(--radius-xs)', objectFit: 'cover', flexShrink: 0 }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>{act.name}</span>
                    <Badge variant="neutral">{act.category}</Badge>
                  </div>
                  <div style={{ display: 'flex', gap: '0.75rem', fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                    <span>
                      {act.durationHours !== undefined && act.durationHours > 0
                        ? `${act.durationHours}h`
                        : 'Duration unavailable'}
                    </span>
                    <span>•</span>
                    <span>
                      {act.costUSD === undefined || act.costUSD === null
                        ? 'Price unavailable'
                        : act.costUSD === 0
                        ? 'Free'
                        : formatPrice(act.costUSD)}
                    </span>
                  </div>
                </div>
                {isSelected && <Check size={16} color="var(--accent-primary)" style={{ flexShrink: 0 }} />}
              </div>
            );
          })}
        </div>

        {/* Scheduled Time & Notes */}
        <div style={{ display: 'grid', gridTemplateColumns: '140px 1fr', gap: '0.75rem' }}>
          <div>
            <label className="text-xs font-semibold text-secondary" style={{ display: 'block', marginBottom: '0.35rem' }}>
              Scheduled Time
            </label>
            <input
              type="time"
              value={scheduledTime}
              onChange={(e) => setScheduledTime(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '0.55rem 0.75rem',
                backgroundColor: 'var(--bg-secondary)',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.85rem',
                border: '1px solid var(--border-light)'
              }}
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-secondary" style={{ display: 'block', marginBottom: '0.35rem' }}>
              Custom Notes (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. Meet guide at entrance, bring voucher"
              value={customNotes}
              onChange={(e) => setCustomNotes(e.target.value)}
              style={{
                width: '100%',
                padding: '0.55rem 0.75rem',
                backgroundColor: 'var(--bg-secondary)',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.85rem',
                border: '1px solid var(--border-light)'
              }}
            />
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
          <Button variant="ghost" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" loading={loading} icon={<Plus size={15} />}>
            Add to Day {dayNumber}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

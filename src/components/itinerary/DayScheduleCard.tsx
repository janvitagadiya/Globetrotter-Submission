import React, { useState } from 'react';
import {
  Calendar,
  MapPin,
  Plus,
  ChevronDown,
  ChevronUp,
  FileText
} from 'lucide-react';
import type { ItineraryDay, ItineraryActivity } from '../../types';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { ItineraryItemRow } from './ItineraryItemRow';
import { AddActivityPickerModal } from './AddActivityPickerModal';
import { CustomActivityModal } from './CustomActivityModal';
import { useCurrency } from '../../context/CurrencyContext';

interface DayScheduleCardProps {
  day: ItineraryDay;
  onAddActivity: (dayId: string, activityData: Omit<ItineraryActivity, 'id'>) => Promise<void>;
  onRemoveActivity: (dayId: string, activityId: string) => Promise<void>;
  onUpdateActivity: (dayId: string, activity: ItineraryActivity) => Promise<void>;
  onUpdateDayNotes?: (dayId: string, notes: string) => void;
}

export const DayScheduleCard: React.FC<DayScheduleCardProps> = ({
  day,
  onAddActivity,
  onRemoveActivity,
  onUpdateActivity,
  onUpdateDayNotes
}) => {
  const { formatPrice } = useCurrency();
  const [isExpanded, setIsExpanded] = useState(true);
  const [pickerModalOpen, setPickerModalOpen] = useState(false);
  const [customModalOpen, setCustomModalOpen] = useState(false);
  const [isEditingNotes, setIsEditingNotes] = useState(false);
  const [dayNotes, setDayNotes] = useState(day.notes || '');

  // Calculate day total cost
  const dayTotalUSD = day.activities.reduce((sum, act) => sum + (act.costUSD || 0), 0);

  // Chronologically sort activities
  const sortedActivities = [...day.activities].sort((a, b) => {
    const timeA = a.time || '00:00';
    const timeB = b.time || '00:00';
    return timeA.localeCompare(timeB);
  });

  const handleNotesSave = () => {
    if (onUpdateDayNotes) {
      onUpdateDayNotes(day.id, dayNotes.trim());
    }
    setIsEditingNotes(false);
  };

  return (
    <div
      className="card"
      style={{
        marginBottom: '1.5rem',
        overflow: 'hidden',
        border: '1px solid var(--border-light)',
        boxShadow: 'var(--shadow-xs)'
      }}
    >
      {/* Day Header Row */}
      <div
        style={{
          padding: '1rem 1.25rem',
          backgroundColor: 'var(--bg-secondary)',
          borderBottom: isExpanded ? '1px solid var(--border-light)' : 'none',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.75rem',
          cursor: 'pointer'
        }}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
          <div
            style={{
              backgroundColor: 'var(--accent-primary)',
              color: '#FFFFFF',
              borderRadius: 'var(--radius-sm)',
              padding: '0.35rem 0.65rem',
              fontWeight: 700,
              fontSize: '0.8125rem',
              fontFamily: 'var(--font-display)',
              letterSpacing: '0.05em'
            }}
          >
            DAY {day.dayNumber}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.9rem', fontWeight: 600 }}>
            <Calendar size={14} color="var(--text-muted)" />
            <span>{day.date}</span>
          </div>

          <Badge variant="neutral" icon={<MapPin size={11} />}>
            {day.cityName}
          </Badge>
        </div>

        {/* Header Right: Activity count & cost */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <span className="text-xs text-secondary font-medium">
            {day.activities.length} {day.activities.length === 1 ? 'activity' : 'activities'}
          </span>

          <span
            style={{
              fontWeight: 700,
              fontSize: '0.925rem',
              fontFamily: 'var(--font-display)',
              color: 'var(--text-primary)'
            }}
          >
            {dayTotalUSD === 0 ? 'Free' : formatPrice(dayTotalUSD)}
          </span>

          <button
            type="button"
            style={{
              color: 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              cursor: 'pointer',
              background: 'transparent',
              border: 'none'
            }}
            aria-label={isExpanded ? 'Collapse day' : 'Expand day'}
          >
            {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </button>
        </div>
      </div>

      {/* Day Body Content */}
      {isExpanded && (
        <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {/* Day Journal / Notes Banner */}
          {isEditingNotes ? (
            <div
              style={{
                backgroundColor: 'var(--bg-secondary)',
                borderRadius: 'var(--radius-md)',
                padding: '0.75rem',
                border: '1px solid var(--border-light)'
              }}
            >
              <textarea
                placeholder="Add private day notes, morning meeting point, weather tips..."
                rows={2}
                value={dayNotes}
                onChange={(e) => setDayNotes(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.5rem',
                  fontSize: '0.8125rem',
                  backgroundColor: 'var(--bg-surface)',
                  borderRadius: 'var(--radius-xs)',
                  border: '1px solid var(--border-light)',
                  resize: 'vertical'
                }}
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '0.5rem' }}>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setIsEditingNotes(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={handleNotesSave}
                >
                  Save Note
                </button>
              </div>
            </div>
          ) : (
            dayNotes && (
              <div
                style={{
                  backgroundColor: 'rgba(216, 86, 55, 0.05)',
                  borderLeft: '3px solid var(--accent-primary)',
                  padding: '0.65rem 0.85rem',
                  borderRadius: 'var(--radius-xs)',
                  fontSize: '0.8125rem',
                  color: 'var(--text-secondary)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <span>{dayNotes}</span>
                <button
                  type="button"
                  onClick={() => setIsEditingNotes(true)}
                  style={{
                    fontSize: '0.75rem',
                    color: 'var(--accent-primary)',
                    fontWeight: 600,
                    cursor: 'pointer',
                    background: 'transparent',
                    border: 'none'
                  }}
                >
                  Edit
                </button>
              </div>
            )
          )}

          {/* Activities List */}
          {sortedActivities.length === 0 ? (
            <div
              style={{
                textAlign: 'center',
                padding: '2.5rem 1rem',
                backgroundColor: 'var(--bg-secondary)',
                borderRadius: 'var(--radius-md)',
                border: '1px dashed var(--border-light)'
              }}
            >
              <p className="text-xs text-secondary" style={{ marginBottom: '1rem' }}>
                No activities scheduled for Day {day.dayNumber} in {day.cityName}.
              </p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                <Button
                  variant="secondary"
                  size="sm"
                  icon={<Plus size={14} />}
                  onClick={() => setPickerModalOpen(true)}
                >
                  Pick Curated Experience
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  icon={<Plus size={14} />}
                  onClick={() => setCustomModalOpen(true)}
                >
                  Add Custom Event
                </Button>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {sortedActivities.map((act) => (
                <ItineraryItemRow
                  key={act.id}
                  activity={act}
                  onUpdate={(updated) => onUpdateActivity(day.id, updated)}
                  onRemove={(actId) => onRemoveActivity(day.id, actId)}
                />
              ))}
            </div>
          )}

          {/* Bottom Day Actions */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingTop: '0.75rem',
              borderTop: '1px solid var(--border-light)',
              flexWrap: 'wrap',
              gap: '0.75rem'
            }}
          >
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <Button
                variant="secondary"
                size="sm"
                icon={<Plus size={14} />}
                onClick={() => setPickerModalOpen(true)}
              >
                Curated Experience
              </Button>
              <Button
                variant="ghost"
                size="sm"
                icon={<Plus size={14} />}
                onClick={() => setCustomModalOpen(true)}
              >
                Custom Event
              </Button>
            </div>

            {!dayNotes && !isEditingNotes && (
              <button
                type="button"
                onClick={() => setIsEditingNotes(true)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  fontSize: '0.75rem',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  background: 'transparent',
                  border: 'none'
                }}
              >
                <FileText size={13} /> Add Day Note
              </button>
            )}
          </div>
        </div>
      )}

      {/* Modals */}
      <AddActivityPickerModal
        isOpen={pickerModalOpen}
        onClose={() => setPickerModalOpen(false)}
        dayId={day.id}
        dayNumber={day.dayNumber}
        cityId={day.cityId}
        cityName={day.cityName}
        onAddActivity={onAddActivity}
      />

      <CustomActivityModal
        isOpen={customModalOpen}
        onClose={() => setCustomModalOpen(false)}
        dayId={day.id}
        dayNumber={day.dayNumber}
        onAddCustomActivity={onAddActivity}
      />
    </div>
  );
};

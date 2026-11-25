import React, { useState } from 'react';
import { Clock, Trash2, Edit2, Check, X } from 'lucide-react';
import type { ItineraryActivity } from '../../types';
import { Badge } from '../common/Badge';
import { useCurrency } from '../../context/CurrencyContext';

interface ItineraryItemRowProps {
  activity: ItineraryActivity;
  onUpdate: (updated: ItineraryActivity) => void;
  onRemove: (activityId: string) => void;
}

export const ItineraryItemRow: React.FC<ItineraryItemRowProps> = ({
  activity,
  onUpdate,
  onRemove
}) => {
  const { formatPrice } = useCurrency();
  const [isEditing, setIsEditing] = useState(false);
  const [editTime, setEditTime] = useState(activity.time || '10:00');
  const [editName, setEditName] = useState(activity.name);
  const [editCost, setEditCost] = useState(activity.costUSD.toString());
  const [editNotes, setEditNotes] = useState(activity.notes || '');

  const handleSave = () => {
    onUpdate({
      ...activity,
      name: editName.trim() || activity.name,
      time: editTime,
      costUSD: parseFloat(editCost) || 0,
      notes: editNotes.trim()
    });
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <div
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--accent-primary)',
          borderRadius: 'var(--radius-md)',
          padding: '1rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.75rem'
        }}
      >
        <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr 100px', gap: '0.5rem' }}>
          <div>
            <label className="text-xs font-semibold text-secondary">Time</label>
            <input
              type="time"
              value={editTime}
              onChange={(e) => setEditTime(e.target.value)}
              style={{
                width: '100%',
                padding: '0.4rem',
                backgroundColor: 'var(--bg-secondary)',
                borderRadius: 'var(--radius-xs)',
                fontSize: '0.8125rem'
              }}
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-secondary">Activity Name</label>
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              style={{
                width: '100%',
                padding: '0.4rem',
                backgroundColor: 'var(--bg-secondary)',
                borderRadius: 'var(--radius-xs)',
                fontSize: '0.8125rem'
              }}
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-secondary">Cost ($ USD)</label>
            <input
              type="number"
              value={editCost}
              onChange={(e) => setEditCost(e.target.value)}
              style={{
                width: '100%',
                padding: '0.4rem',
                backgroundColor: 'var(--bg-secondary)',
                borderRadius: 'var(--radius-xs)',
                fontSize: '0.8125rem'
              }}
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-secondary">Notes</label>
          <input
            type="text"
            placeholder="Custom notes or directions"
            value={editNotes}
            onChange={(e) => setEditNotes(e.target.value)}
            style={{
              width: '100%',
              padding: '0.4rem',
              backgroundColor: 'var(--bg-secondary)',
              borderRadius: 'var(--radius-xs)',
              fontSize: '0.8125rem'
            }}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setIsEditing(false)}
          >
            <X size={14} /> Cancel
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={handleSave}
          >
            <Check size={14} /> Save
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0.85rem 1rem',
        backgroundColor: 'var(--bg-surface)',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--border-light)',
        gap: '1rem',
        transition: 'all var(--transition-fast)'
      }}
    >
      {/* Left: Time badge + name & category */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flex: 1, minWidth: 0 }}>
        <div
          style={{
            backgroundColor: 'var(--bg-secondary)',
            color: 'var(--text-primary)',
            padding: '0.3rem 0.65rem',
            borderRadius: 'var(--radius-xs)',
            fontFamily: 'var(--font-display)',
            fontSize: '0.8125rem',
            fontWeight: 700,
            flexShrink: 0,
            border: '1px solid var(--border-light)'
          }}
        >
          {activity.time || 'All Day'}
        </div>

        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <span
              style={{
                fontWeight: 600,
                fontSize: '0.925rem',
                color: 'var(--text-primary)'
              }}
            >
              {activity.name}
            </span>
            <Badge variant="neutral">{activity.category}</Badge>
            {activity.isCustom && (
              <span
                style={{
                  fontSize: '0.65rem',
                  color: 'var(--accent-terracotta)',
                  fontWeight: 700,
                  textTransform: 'uppercase'
                }}
              >
                Custom
              </span>
            )}
          </div>

          {activity.notes && (
            <p
              className="text-xs text-secondary"
              style={{
                marginTop: '0.2rem',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}
            >
              {activity.notes}
            </p>
          )}
        </div>
      </div>

      {/* Middle: Duration & Price */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexShrink: 0 }}>
        {activity.durationHours > 0 && (
          <span className="text-xs text-secondary" style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
            <Clock size={12} /> {activity.durationHours}h
          </span>
        )}

        <span
          style={{
            fontWeight: 700,
            fontFamily: 'var(--font-display)',
            fontSize: '0.925rem',
            color: 'var(--text-primary)',
            minWidth: '60px',
            textAlign: 'right'
          }}
        >
          {activity.costUSD === 0 ? 'Free' : formatPrice(activity.costUSD)}
        </span>
      </div>

      {/* Right: Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', flexShrink: 0 }}>
        <button
          type="button"
          onClick={() => setIsEditing(true)}
          style={{
            width: 28,
            height: 28,
            borderRadius: 'var(--radius-xs)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--text-muted)',
            cursor: 'pointer',
            border: 'none',
            background: 'transparent'
          }}
          title="Edit activity"
        >
          <Edit2 size={14} />
        </button>

        <button
          type="button"
          onClick={() => onRemove(activity.id)}
          style={{
            width: 28,
            height: 28,
            borderRadius: 'var(--radius-xs)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--text-muted)',
            cursor: 'pointer',
            border: 'none',
            background: 'transparent'
          }}
          title="Remove activity"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
};

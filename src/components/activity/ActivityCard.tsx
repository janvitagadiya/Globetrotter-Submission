import React, { useState } from 'react';
import { Clock, Star, Plus } from 'lucide-react';
import type { Activity } from '../../types';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { useCurrency } from '../../context/CurrencyContext';
import { RELIABLE_FALLBACK_IMAGES } from '../../services/image/imageService';

interface ActivityCardProps {
  activity: Activity;
  onAddClick: (activity: Activity) => void;
}

export const ActivityCard: React.FC<ActivityCardProps> = ({ activity, onAddClick }) => {
  const { formatPrice } = useCurrency();

  const fallbackUrl =
    RELIABLE_FALLBACK_IMAGES[activity.category] || RELIABLE_FALLBACK_IMAGES.sightseeing;
  const [imgSrc, setImgSrc] = useState<string>(activity.image || fallbackUrl);

  const attributionTitle = activity.imageAttribution
    ? `Photo by ${activity.imageAttribution.photographerName} on ${
        activity.imageAttribution.source === 'unsplash' ? 'Unsplash' : 'Wikimedia Commons'
      }`
    : undefined;

  return (
    <div
      className="card card-hover"
      style={{
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        height: '100%'
      }}
      title={attributionTitle}
    >
      {/* Activity Image Banner */}
      <div style={{ position: 'relative', height: '190px', backgroundColor: '#111317' }}>
        <img
          src={imgSrc}
          alt={activity.name}
          loading="lazy"
          onError={() => {
            if (imgSrc !== fallbackUrl) {
              setImgSrc(fallbackUrl);
            }
          }}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />

        {/* Category Badge */}
        <div style={{ position: 'absolute', top: 12, left: 12, display: 'flex', gap: '0.35rem', alignItems: 'center' }}>
          <Badge variant="dark">{activity.category}</Badge>
          {activity.imageAttribution && (
            <span
              style={{
                fontSize: '0.625rem',
                color: 'rgba(255, 255, 255, 0.75)',
                backgroundColor: 'rgba(17, 19, 23, 0.65)',
                backdropFilter: 'blur(4px)',
                padding: '2px 5px',
                borderRadius: 'var(--radius-xs)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '2px'
              }}
              title={attributionTitle}
            >
              📷 {activity.imageAttribution.source === 'unsplash' ? 'Unsplash' : 'Wikimedia'}
            </span>
          )}
        </div>

        {/* Rating Pill */}
        {activity.rating !== undefined && activity.rating > 0 ? (
          <div
            style={{
              position: 'absolute',
              bottom: 10,
              right: 12,
              backgroundColor: 'rgba(17, 19, 23, 0.75)',
              backdropFilter: 'blur(4px)',
              color: '#FFFFFF',
              padding: '3px 8px',
              borderRadius: 'var(--radius-full)',
              fontSize: '0.75rem',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '3px'
            }}
          >
            <Star size={12} color="#FBBF24" fill="#FBBF24" />
            <span>{activity.rating.toFixed(1)}</span>
          </div>
        ) : (
          <div
            style={{
              position: 'absolute',
              bottom: 10,
              right: 12,
              backgroundColor: 'rgba(17, 19, 23, 0.65)',
              backdropFilter: 'blur(4px)',
              color: 'rgba(255, 255, 255, 0.75)',
              padding: '3px 8px',
              borderRadius: 'var(--radius-full)',
              fontSize: '0.7rem',
              fontWeight: 500
            }}
          >
            Rating unavailable
          </div>
        )}
      </div>

      {/* Card Content Body */}
      <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', flex: 1 }}>
        <h3 className="editorial-title-card" style={{ fontSize: '1.1rem', marginBottom: '0.4rem' }}>
          {activity.name}
        </h3>

        <p
          className="text-xs text-secondary"
          style={{
            marginBottom: '1rem',
            lineHeight: 1.5,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden'
          }}
        >
          {activity.description}
        </p>

        {/* Tags */}
        <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
          {activity.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              style={{
                fontSize: '0.7rem',
                color: 'var(--text-secondary)',
                backgroundColor: 'var(--bg-secondary)',
                padding: '2px 7px',
                borderRadius: 'var(--radius-xs)'
              }}
            >
              {tag}
            </span>
          ))}
        </div>

        {/* Bottom Metrics & Add Action */}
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
            <div
              style={{
                fontSize: activity.costUSD !== undefined ? '1.05rem' : '0.85rem',
                fontWeight: activity.costUSD !== undefined ? 700 : 500,
                fontFamily: activity.costUSD !== undefined ? 'var(--font-display)' : 'inherit',
                color: activity.costUSD !== undefined ? 'var(--text-primary)' : 'var(--text-muted)'
              }}
            >
              {activity.costUSD === undefined || activity.costUSD === null
                ? 'Price unavailable'
                : activity.costUSD === 0
                ? 'Free'
                : formatPrice(activity.costUSD)}
            </div>
            <div className="text-xs text-muted" style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
              <Clock size={11} />{' '}
              {activity.durationHours !== undefined && activity.durationHours > 0
                ? `${activity.durationHours} hrs`
                : 'Duration unavailable'}
            </div>
          </div>

          <Button
            variant="secondary"
            size="sm"
            icon={<Plus size={14} />}
            onClick={() => onAddClick(activity)}
          >
            Add to Trip
          </Button>
        </div>
      </div>
    </div>
  );
};

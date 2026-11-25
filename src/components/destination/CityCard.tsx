import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Heart, Clock, DollarSign } from 'lucide-react';
import type { City } from '../../types';
import { Badge } from '../common/Badge';
import { useSaved } from '../../context/SavedContext';
import { useCurrency } from '../../context/CurrencyContext';
import { RELIABLE_FALLBACK_IMAGES } from '../../services/image/imageService';

interface CityCardProps {
  city: City;
  height?: string;
}

export const CityCard: React.FC<CityCardProps> = ({
  city,
  height = '370px'
}) => {
  const navigate = useNavigate();
  const { isSaved, toggleSaved } = useSaved();
  const { formatPrice } = useCurrency();
  const saved = isSaved(city.id);

  const fallbackUrl =
    RELIABLE_FALLBACK_IMAGES[city.continent] || RELIABLE_FALLBACK_IMAGES.default;
  const cardImage = city.galleryImages?.[0] || city.heroImage || fallbackUrl;

  const [imgSrc, setImgSrc] = useState<string>(cardImage);

  useEffect(() => {
    setImgSrc(cardImage);
  }, [cardImage]);

  const costLabel =
    city.costLevel === 'luxury' ? '$$$ Luxury' : city.costLevel === 'budget' ? '$ Budget' : '$$ Moderate';

  const attributionTitle = city.imageAttribution
    ? `Photo by ${city.imageAttribution.photographerName} on ${city.imageAttribution.source === 'unsplash' ? 'Unsplash' : 'Wikimedia Commons'
    }`
    : undefined;

  return (
    <div
      className="photo-card"
      style={{ height }}
      onClick={() => navigate(`/city/${city.id}`)}
      role="button"
      tabIndex={0}
      title={attributionTitle}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          navigate(`/city/${city.id}`);
        }
      }}
    >
      <img
        src={imgSrc}
        alt={city.name}
        loading="lazy"
        onError={() => {
          if (imgSrc !== fallbackUrl) {
            setImgSrc(fallbackUrl);
          }
        }}
      />

      {/* Editorial Overlay */}
      <div className="photo-card-overlay">
        {/* Top Badges & Actions */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 'auto',
            width: '100%'
          }}
        >
          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <Badge variant="dark" icon={<MapPin size={11} />}>
              {city.country}
            </Badge>
            <Badge variant="dark">
              {costLabel}
            </Badge>
            {city.imageAttribution && (
              <span
                style={{
                  fontSize: '0.65rem',
                  color: 'rgba(255, 255, 255, 0.75)',
                  backgroundColor: 'rgba(17, 19, 23, 0.65)',
                  backdropFilter: 'blur(4px)',
                  padding: '2px 6px',
                  borderRadius: 'var(--radius-xs)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '2px',
                  letterSpacing: '0.02em'
                }}
              >
                📷 {city.imageAttribution.source === 'unsplash' ? 'Unsplash' : 'Wikimedia'}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleSaved(city.id);
            }}
            style={{
              pointerEvents: 'auto',
              width: 34,
              height: 34,
              borderRadius: '50%',
              backgroundColor: 'rgba(17, 19, 23, 0.7)',
              backdropFilter: 'blur(4px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: saved ? '#EF4444' : '#FFFFFF',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              cursor: 'pointer',
              transition: 'transform 0.15s ease'
            }}
            aria-label={saved ? `Remove ${city.name} from wishlist` : `Save ${city.name} to wishlist`}
          >
            <Heart size={16} fill={saved ? '#EF4444' : 'none'} strokeWidth={2} />
          </button>
        </div>

        {/* Bottom Content */}
        <div>
          <h3
            className="editorial-title-card"
            style={{
              color: '#FFFFFF',
              fontSize: '1.4rem',
              marginBottom: '0.25rem',
              textShadow: '0 1px 4px rgba(0,0,0,0.5)'
            }}
          >
            {city.name}
          </h3>

          <p
            style={{
              color: 'rgba(255, 255, 255, 0.85)',
              fontSize: '0.8125rem',
              lineHeight: 1.4,
              marginBottom: '0.85rem',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden'
            }}
          >
            {city.tagline}
          </p>

          {/* Quick Metrics Footer */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderTop: '1px solid rgba(255, 255, 255, 0.2)',
              paddingTop: '0.65rem',
              fontSize: '0.75rem',
              color: 'rgba(255, 255, 255, 0.95)',
              fontWeight: 500
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
              <DollarSign size={13} color="rgba(255, 255, 255, 0.8)" />
              ~{formatPrice(city.avgDailyCostUSD)} / day
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
              <Clock size={13} color="rgba(255, 255, 255, 0.8)" />
              {city.recommendedDurationDays} days recommended
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

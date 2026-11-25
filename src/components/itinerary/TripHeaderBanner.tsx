import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar,
  MapPin,
  Users,
  Share2,
  Edit3,
  ArrowLeft,
  Plus
} from 'lucide-react';
import type { Trip } from '../../types';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { useCurrency } from '../../context/CurrencyContext';

interface TripHeaderBannerProps {
  trip: Trip;
  onEditTrip: () => void;
  onAddCity: () => void;
  onShare: () => void;
  grandTotal: number;
}

export const TripHeaderBanner: React.FC<TripHeaderBannerProps> = ({
  trip,
  onEditTrip,
  onAddCity,
  onShare,
  grandTotal
}) => {
  const navigate = useNavigate();
  const { formatPrice } = useCurrency();
  const daysCount = Math.max(1, trip.itineraryDays.length);

  return (
    <section
      style={{
        position: 'relative',
        minHeight: '360px',
        display: 'flex',
        alignItems: 'flex-end',
        color: '#FFFFFF',
        overflow: 'hidden',
        backgroundColor: '#111317'
      }}
    >
      {/* Cover Image Background */}
      <img
        src={trip.coverImage}
        alt={trip.title}
        onError={(e) => {
          (e.target as HTMLImageElement).src =
            'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1600&q=80';
        }}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          filter: 'brightness(0.78)'
        }}
      />
      <div style={{ position: 'absolute', inset: 0, background: 'var(--overlay-hero)' }} />

      <div className="container" style={{ position: 'relative', zIndex: 10, paddingBottom: '2.75rem', paddingTop: '3rem' }}>
        {/* Back navigation */}
        <button
          type="button"
          onClick={() => navigate('/trips')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.35rem',
            color: 'rgba(255, 255, 255, 0.85)',
            fontSize: '0.85rem',
            marginBottom: '1.25rem',
            cursor: 'pointer',
            background: 'transparent',
            border: 'none'
          }}
        >
          <ArrowLeft size={16} /> Back to My Trips
        </button>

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
            {/* Pill Badges */}
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.65rem', flexWrap: 'wrap' }}>
              <Badge variant="dark" icon={<Calendar size={12} />}>
                {trip.startDate} → {trip.endDate} ({daysCount} Days)
              </Badge>
              <Badge variant="dark" icon={<MapPin size={12} />}>
                {trip.cities.map((c) => c.cityName).join(' → ') || 'Destinations'}
              </Badge>
              <Badge variant="dark" icon={<Users size={12} />}>
                {trip.travelersCount} {trip.travelersCount === 1 ? 'Traveler' : 'Travelers'}
              </Badge>
              <Badge variant="gold">
                Est. Total: {formatPrice(grandTotal)}
              </Badge>
            </div>

            <h1
              className="editorial-title-hero"
              style={{ fontSize: 'clamp(2rem, 4.5vw, 3.5rem)', marginBottom: '0.5rem' }}
            >
              {trip.title}
            </h1>

            <p className="lead-text-light" style={{ maxWidth: '640px', opacity: 0.95, fontSize: '1rem' }}>
              {trip.description}
            </p>
          </div>

          {/* Header Action Buttons */}
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={onEditTrip}
              className="btn btn-white btn-sm"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
            >
              <Edit3 size={15} /> Edit Trip
            </button>

            <button
              type="button"
              onClick={onAddCity}
              className="btn btn-white btn-sm"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
            >
              <Plus size={15} /> Add Destination
            </button>

            <Button
              variant="primary"
              size="sm"
              icon={<Share2 size={15} />}
              onClick={onShare}
            >
              Share Itinerary
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

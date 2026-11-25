import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { City, ImageAttribution } from '../../types';
import { RELIABLE_FALLBACK_IMAGES } from '../../services/image/imageService';

interface GalleryModalProps {
  city: City | null;
  isOpen: boolean;
  onClose: () => void;
}

export const GalleryModal: React.FC<GalleryModalProps> = ({ city, isOpen, onClose }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  if (!city || !isOpen) return null;

  const fallbackUrl =
    RELIABLE_FALLBACK_IMAGES[city.continent] || RELIABLE_FALLBACK_IMAGES.default;

  const allImages = [city.heroImage, ...(city.galleryImages || [])];
  const allAttributions: (ImageAttribution | undefined)[] = [
    city.imageAttribution,
    ...(city.galleryAttributions || [])
  ];

  const currentAttribution = allAttributions[currentIndex];

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % allImages.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + allImages.length) % allImages.length);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${city.name} Photography`}
      subtitle={`Curated imagery from ${city.name}, ${city.country} (${currentIndex + 1} of ${allImages.length})`}
      maxWidth="780px"
    >
      <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {/* Main Display Image */}
        <div
          style={{
            position: 'relative',
            height: '420px',
            borderRadius: 'var(--radius-md)',
            overflow: 'hidden',
            backgroundColor: '#111317'
          }}
        >
          <img
            src={allImages[currentIndex] || fallbackUrl}
            alt={`${city.name} view ${currentIndex + 1}`}
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              if (target.src !== fallbackUrl) {
                target.src = fallbackUrl;
              }
            }}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />

          {/* Navigation Arrows */}
          {allImages.length > 1 && (
            <>
              <button
                type="button"
                onClick={handlePrev}
                style={{
                  position: 'absolute',
                  left: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: '38px',
                  height: '38px',
                  borderRadius: '50%',
                  backgroundColor: 'rgba(17, 19, 23, 0.75)',
                  backdropFilter: 'blur(4px)',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  border: 'none',
                  zIndex: 2
                }}
                aria-label="Previous photo"
              >
                <ChevronLeft size={20} />
              </button>

              <button
                type="button"
                onClick={handleNext}
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: '38px',
                  height: '38px',
                  borderRadius: '50%',
                  backgroundColor: 'rgba(17, 19, 23, 0.75)',
                  backdropFilter: 'blur(4px)',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  border: 'none',
                  zIndex: 2
                }}
                aria-label="Next photo"
              >
                <ChevronRight size={20} />
              </button>
            </>
          )}

          {/* Photo Attribution Overlay on modal */}
          {currentAttribution && (
            <div
              style={{
                position: 'absolute',
                bottom: '10px',
                right: '12px',
                backgroundColor: 'rgba(17, 19, 23, 0.75)',
                backdropFilter: 'blur(6px)',
                color: 'rgba(255, 255, 255, 0.9)',
                padding: '4px 10px',
                borderRadius: 'var(--radius-xs)',
                fontSize: '0.725rem',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                zIndex: 2
              }}
            >
              <span>Photo by</span>
              <a
                href={currentAttribution.photographerUrl || '#'}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: '#FFFFFF', fontWeight: 600, textDecoration: 'underline' }}
              >
                {currentAttribution.photographerName}
              </a>
              <span>on</span>
              <a
                href={
                  currentAttribution.sourceUrl ||
                  'https://unsplash.com/?utm_source=GlobeTrotter&utm_medium=referral'
                }
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: '#FFFFFF', fontWeight: 600, textDecoration: 'underline' }}
              >
                {currentAttribution.source === 'unsplash' ? 'Unsplash' : 'Wikimedia Commons'}
              </a>
            </div>
          )}
        </div>

        {/* Thumbnail Strip */}
        <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', paddingBottom: '0.25rem' }}>
          {allImages.map((imgUrl, idx) => (
            <div
              key={`${imgUrl}-${idx}`}
              onClick={() => setCurrentIndex(idx)}
              style={{
                width: '80px',
                height: '56px',
                borderRadius: 'var(--radius-sm)',
                overflow: 'hidden',
                cursor: 'pointer',
                flexShrink: 0,
                border: `2px solid ${currentIndex === idx ? 'var(--accent-primary)' : 'transparent'}`,
                opacity: currentIndex === idx ? 1 : 0.65,
                transition: 'all var(--transition-fast)'
              }}
            >
              <img
                src={imgUrl || fallbackUrl}
                alt={`Thumbnail ${idx + 1}`}
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  if (target.src !== fallbackUrl) {
                    target.src = fallbackUrl;
                  }
                }}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
          ))}
        </div>
      </div>
    </Modal>
  );
};

import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer
      style={{
        backgroundColor: 'var(--bg-dark)',
        color: 'var(--text-light)',
        borderTop: '1px solid var(--border-dark)',
        paddingTop: '4rem',
        paddingBottom: '2.5rem',
        marginTop: 'auto'
      }}
    >
      <div className="container">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '2.5rem',
            paddingBottom: '3rem',
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
          }}
        >
          {/* Brand Col */}
          <div style={{ maxWidth: '320px' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.65rem',
                marginBottom: '1rem'
              }}
            >
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--accent-primary)',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <Compass size={20} />
              </div>
              <span
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '1.35rem',
                  fontWeight: 700,
                  color: '#FFFFFF'
                }}
              >
                GlobeTrotter
              </span>
            </div>
            <p
              style={{
                color: 'rgba(255, 255, 255, 0.65)',
                fontSize: '0.875rem',
                lineHeight: 1.6
              }}
            >
              A photo-first travel companion crafted for wanderers. Discover world cities, organize day-by-day itineraries, and share memorable journeys.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '0.85rem',
                fontWeight: 700,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: '#FFFFFF',
                marginBottom: '1.25rem'
              }}
            >
              Explore
            </h4>
            <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <li>
                <Link
                  to="/explore"
                  style={{ color: 'rgba(255, 255, 255, 0.7)', fontSize: '0.875rem', transition: 'color var(--transition-fast)' }}
                >
                  Featured Destinations
                </Link>
              </li>
              <li>
                <Link
                  to="/explore?continent=Europe"
                  style={{ color: 'rgba(255, 255, 255, 0.7)', fontSize: '0.875rem' }}
                >
                  European Getaways
                </Link>
              </li>
              <li>
                <Link
                  to="/explore?continent=Asia"
                  style={{ color: 'rgba(255, 255, 255, 0.7)', fontSize: '0.875rem' }}
                >
                  Asian Capitals
                </Link>
              </li>
              <li>
                <Link
                  to="/explore?costLevel=budget"
                  style={{ color: 'rgba(255, 255, 255, 0.7)', fontSize: '0.875rem' }}
                >
                  Budget Friendly Trips
                </Link>
              </li>
            </ul>
          </div>

          {/* Planning Tools */}
          <div>
            <h4
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '0.85rem',
                fontWeight: 700,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: '#FFFFFF',
                marginBottom: '1.25rem'
              }}
            >
              Itinerary Tools
            </h4>
            <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <li>
                <Link
                  to="/trips"
                  style={{ color: 'rgba(255, 255, 255, 0.7)', fontSize: '0.875rem' }}
                >
                  My Trips
                </Link>
              </li>
              <li>
                <Link
                  to="/calendar"
                  style={{ color: 'rgba(255, 255, 255, 0.7)', fontSize: '0.875rem' }}
                >
                  Trip Calendar
                </Link>
              </li>
              <li>
                <Link
                  to="/saved"
                  style={{ color: 'rgba(255, 255, 255, 0.7)', fontSize: '0.875rem' }}
                >
                  Saved Wishlist
                </Link>
              </li>
              <li>
                <Link
                  to="/admin"
                  style={{ color: 'rgba(255, 255, 255, 0.7)', fontSize: '0.875rem' }}
                >
                  Admin Intelligence
                </Link>
              </li>
            </ul>
          </div>

          {/* Editorial Philosophy */}
          <div>
            <h4
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '0.85rem',
                fontWeight: 700,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: '#FFFFFF',
                marginBottom: '1.25rem'
              }}
            >
              Design Philosophy
            </h4>
            <p
              style={{
                color: 'rgba(255, 255, 255, 0.65)',
                fontSize: '0.875rem',
                lineHeight: 1.6
              }}
            >
              Inspired by editorial travel journals and architectural simplicity. Photography-first, uncluttered, and built to inspire your next adventure.
            </p>
          </div>
        </div>

        {/* Bottom Bar */}
        <div
          style={{
            paddingTop: '2rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem',
            fontSize: '0.8125rem',
            color: 'rgba(255, 255, 255, 0.5)'
          }}
        >
          <p>© {new Date().getFullYear()} GlobeTrotter MVP. Editorial Travel Planning.</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span>Curated with</span>
            <Heart size={14} color="var(--accent-primary)" fill="var(--accent-primary)" />
            <span>for explorers everywhere</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

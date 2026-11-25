import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Sparkles, MapPin } from 'lucide-react';

interface AuthLayoutProps {
  children: React.ReactNode;
  heroImage?: string;
  heroLocation?: string;
  heroQuote?: string;
  heroAuthor?: string;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({
  children,
  heroImage = 'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1800&q=85', // Santorini / Mediterranean coast
  heroLocation = 'Oia, Santorini • Greece',
  heroQuote = '“Travel is more than the seeing of sights; it is a profound shift in the ideas of living.”',
  heroAuthor = 'Miriam Beard'
}) => {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        backgroundColor: 'var(--bg-primary)',
        color: 'var(--text-primary)',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {/* Visual Hero Panel (Desktop) */}
      <div
        className="auth-hero-panel"
        style={{
          flex: '1 1 50%',
          position: 'relative',
          display: 'none',
          minHeight: '100vh',
          backgroundColor: 'var(--bg-dark)',
          overflow: 'hidden'
        }}
      >
        <img
          src={heroImage}
          alt={heroLocation}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            filter: 'brightness(0.92)'
          }}
        />

        {/* Cinematic Gradient Overlays */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, rgba(17, 19, 23, 0.4) 0%, rgba(17, 19, 23, 0.2) 40%, rgba(17, 19, 23, 0.85) 100%)',
            pointerEvents: 'none'
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(circle at 20% 20%, rgba(216, 86, 55, 0.15), transparent 60%)',
            pointerEvents: 'none'
          }}
        />

        {/* Hero Top Content: Brand Accent */}
        <div
          style={{
            position: 'absolute',
            top: '2.5rem',
            left: '3rem',
            zIndex: 10,
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem'
          }}
        >
          <Link
            to="/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.65rem',
              color: 'var(--text-inverted)',
              textDecoration: 'none'
            }}
          >
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--text-inverted)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 10px rgba(0,0,0,0.3)'
              }}
            >
              <Compass size={20} strokeWidth={2.2} />
            </div>
            <div>
              <span
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '1.25rem',
                  fontWeight: 700,
                  letterSpacing: '-0.02em',
                  color: 'var(--text-inverted)',
                  lineHeight: 1.1,
                  display: 'block'
                }}
              >
                GlobeTrotter
              </span>
            </div>
          </Link>
        </div>

        {/* Hero Bottom Content: Editorial Quote & Location Tag */}
        <div
          style={{
            position: 'absolute',
            bottom: '3rem',
            left: '3rem',
            right: '3rem',
            zIndex: 10,
            color: 'var(--text-inverted)',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.25rem'
          }}
        >
          {/* Location Badge */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.45rem',
              alignSelf: 'flex-start',
              backgroundColor: 'rgba(17, 19, 23, 0.65)',
              backdropFilter: 'blur(8px)',
              WebkitBackdropFilter: 'blur(8px)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              padding: '0.35rem 0.85rem',
              borderRadius: 'var(--radius-full)',
              fontSize: '0.75rem',
              fontFamily: 'var(--font-display)',
              fontWeight: 600,
              letterSpacing: '0.04em',
              color: 'var(--text-inverted)'
            }}
          >
            <MapPin size={13} color="var(--accent-primary)" />
            <span>{heroLocation}</span>
          </div>

          {/* Quote */}
          <div>
            <p
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '1.45rem',
                lineHeight: 1.35,
                fontWeight: 500,
                color: '#FFFFFF',
                maxWidth: '480px',
                textShadow: '0 2px 10px rgba(0,0,0,0.5)'
              }}
            >
              {heroQuote}
            </p>
            {heroAuthor && (
              <span
                style={{
                  display: 'block',
                  marginTop: '0.5rem',
                  fontSize: '0.8125rem',
                  fontFamily: 'var(--font-display)',
                  color: 'rgba(255, 255, 255, 0.75)',
                  letterSpacing: '0.05em',
                  textTransform: 'uppercase',
                  fontWeight: 600
                }}
              >
                — {heroAuthor}
              </span>
            )}
          </div>

          {/* Feature Highlights Bar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '1.5rem',
              paddingTop: '1.25rem',
              borderTop: '1px solid rgba(255, 255, 255, 0.15)',
              fontSize: '0.785rem',
              color: 'rgba(255, 255, 255, 0.8)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Sparkles size={14} color="var(--accent-gold)" />
              <span>Tailored Itineraries</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Compass size={14} color="var(--accent-primary)" />
              <span>Multi-Currency Budgets</span>
            </div>
          </div>
        </div>
      </div>

      {/* Form Side Panel */}
      <div
        style={{
          flex: '1 1 50%',
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          padding: '2.5rem 1.5rem',
          position: 'relative',
          backgroundColor: 'var(--bg-primary)'
        }}
      >
        {/* Top Mobile Brand Bar (Visible on mobile/tablet) */}
        <div
          className="auth-mobile-header"
          style={{
            width: '100%',
            maxWidth: '440px',
            marginBottom: '2rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <Link
            to="/"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.65rem',
              textDecoration: 'none'
            }}
          >
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--text-inverted)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 8px rgba(216, 86, 55, 0.25)'
              }}
            >
              <Compass size={18} strokeWidth={2.2} />
            </div>
            <div>
              <span
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '1.2rem',
                  fontWeight: 700,
                  letterSpacing: '-0.02em',
                  color: 'var(--text-primary)',
                  lineHeight: 1.1,
                  display: 'block'
                }}
              >
                GlobeTrotter
              </span>
            </div>
          </Link>

          <Link
            to="/"
            style={{
              fontSize: '0.8125rem',
              color: 'var(--text-secondary)',
              fontWeight: 500,
              fontFamily: 'var(--font-display)',
              textDecoration: 'none',
              padding: '0.35rem 0.75rem',
              borderRadius: 'var(--radius-full)',
              backgroundColor: 'var(--bg-secondary)',
              border: '1px solid var(--border-light)'
            }}
          >
            ← Home
          </Link>
        </div>

        {/* Centered Form Wrapper */}
        <div
          style={{
            width: '100%',
            maxWidth: '520px'
          }}
        >
          {children}
        </div>
      </div>

      <style>{`
        @media (min-width: 960px) {
          .auth-hero-panel {
            display: block !important;
          }
          .auth-mobile-header {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
};

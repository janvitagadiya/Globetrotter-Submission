import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Compass, Bookmark, Plus, Menu, X, Globe, User, LogIn, UserPlus, Calendar as CalendarIcon } from 'lucide-react';
import { useSaved } from '../../context/SavedContext';
import { useCurrency } from '../../context/CurrencyContext';
import { useAuth } from '../../context/AuthContext';
import { Button } from './Button';
import type { SupportedCurrency } from '../../types';

interface NavbarProps {
  onOpenCreateTrip?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenCreateTrip }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { savedCount } = useSaved();
  const { currency, setCurrency, rates } = useCurrency();
  const { user, signOut } = useAuth();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const isCurrent = (path: string) => {
    if (path === '/' && location.pathname === '/') return true;
    if (path !== '/' && location.pathname.startsWith(path)) return true;
    return false;
  };

  const handleCreateClick = () => {
    if (onOpenCreateTrip) {
      onOpenCreateTrip();
    } else {
      navigate('/trips?action=create');
    }
  };

  return (
    <header
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        height: 'var(--navbar-height)',
        zIndex: 900,
        backgroundColor: isScrolled ? 'rgba(250, 249, 245, 0.95)' : 'var(--bg-primary)',
        backdropFilter: isScrolled ? 'blur(10px)' : 'none',
        WebkitBackdropFilter: isScrolled ? 'blur(10px)' : 'none',
        borderBottom: `1px solid ${isScrolled ? 'var(--border-light)' : 'transparent'}`,
        transition: 'all var(--transition-normal)'
      }}
    >
      <div
        className="container"
        style={{
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1.25rem'
        }}
      >
        {/* Brand Logo */}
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
              width: 38,
              height: 38,
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--accent-primary)',
              color: 'var(--text-inverted)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 8px rgba(216, 86, 55, 0.3)'
            }}
          >
            <Compass size={22} strokeWidth={2.2} />
          </div>
          <div>
            <span
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '1.35rem',
                fontWeight: 700,
                letterSpacing: '-0.02em',
                color: 'var(--text-primary)',
                lineHeight: 1.1,
                display: 'block'
              }}
            >
              GlobeTrotter
            </span>
            <span
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '0.65rem',
                fontWeight: 600,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: 'var(--text-muted)',
                display: 'block'
              }}
            >
              Curated Travel
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav
          style={{
            display: 'none',
            alignItems: 'center',
            gap: '1.75rem'
          }}
          className="desktop-nav"
        >
          <Link
            to="/explore"
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '0.9rem',
              fontWeight: isCurrent('/explore') ? 700 : 500,
              color: isCurrent('/explore') ? 'var(--accent-primary)' : 'var(--text-secondary)',
              transition: 'color var(--transition-fast)'
            }}
          >
            Explore Destinations
          </Link>
          <Link
            to="/trips"
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '0.9rem',
              fontWeight: isCurrent('/trips') ? 700 : 500,
              color: isCurrent('/trips') ? 'var(--accent-primary)' : 'var(--text-secondary)',
              transition: 'color var(--transition-fast)'
            }}
          >
            My Trips
          </Link>
          <Link
            to="/calendar"
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '0.9rem',
              fontWeight: isCurrent('/calendar') ? 700 : 500,
              color: isCurrent('/calendar') ? 'var(--accent-primary)' : 'var(--text-secondary)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.35rem',
              transition: 'color var(--transition-fast)'
            }}
          >
            <CalendarIcon size={15} />
            <span>Calendar</span>
          </Link>
          <Link
            to="/saved"
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '0.9rem',
              fontWeight: isCurrent('/saved') ? 700 : 500,
              color: isCurrent('/saved') ? 'var(--accent-primary)' : 'var(--text-secondary)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              transition: 'color var(--transition-fast)'
            }}
          >
            <Bookmark size={16} />
            <span>Wishlist</span>
            {savedCount > 0 && (
              <span
                style={{
                  backgroundColor: 'var(--accent-primary-subtle)',
                  color: 'var(--accent-primary)',
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  padding: '2px 7px',
                  borderRadius: 'var(--radius-full)'
                }}
              >
                {savedCount}
              </span>
            )}
          </Link>
        </nav>

        {/* Desktop Action Right (Currency, Auth Buttons & Plan Trip) */}
        <div
          style={{
            display: 'none',
            alignItems: 'center',
            gap: '0.75rem'
          }}
          className="desktop-actions"
        >
          {/* Currency Switcher */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.35rem',
              backgroundColor: 'var(--bg-secondary)',
              padding: '0.35rem 0.75rem',
              borderRadius: 'var(--radius-full)',
              border: '1px solid var(--border-light)',
              fontSize: '0.8125rem',
              fontWeight: 600
            }}
          >
            <Globe size={14} color="var(--text-muted)" />
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value as SupportedCurrency)}
              style={{
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: '0.8125rem',
                color: 'var(--text-primary)',
                background: 'transparent'
              }}
              aria-label="Currency"
            >
              {Object.keys(rates).map((c) => (
                <option key={c} value={c}>
                  {c} ({rates[c as SupportedCurrency].symbol})
                </option>
              ))}
            </select>
          </div>

          {/* Authentication Actions */}
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Link
                to="/profile"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.38rem 0.75rem',
                  borderRadius: 'var(--radius-full)',
                  backgroundColor: 'var(--bg-secondary)',
                  border: '1px solid var(--border-light)',
                  fontFamily: 'var(--font-display)',
                  fontSize: '0.8125rem',
                  fontWeight: 600,
                  color: isCurrent('/profile') ? 'var(--accent-primary)' : 'var(--text-primary)',
                  textDecoration: 'none'
                }}
              >
                <User size={14} />
                <span>Profile</span>
              </Link>
              <button
                type="button"
                onClick={() => signOut()}
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '0.8125rem',
                  fontWeight: 600,
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  padding: '0.38rem 0.5rem'
                }}
              >
                Sign Out
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Link
                to="/login"
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  color: isCurrent('/login') ? 'var(--accent-primary)' : 'var(--text-primary)',
                  padding: '0.45rem 0.75rem',
                  textDecoration: 'none',
                  borderRadius: 'var(--radius-full)',
                  transition: 'color var(--transition-fast)'
                }}
              >
                Log In
              </Link>

              <Button
                variant="primary"
                size="sm"
                icon={<UserPlus size={14} />}
                onClick={() => navigate('/signup')}
              >
                Sign Up / Get Started
              </Button>
            </div>
          )}

          <Button
            variant="secondary"
            size="sm"
            icon={<Plus size={15} strokeWidth={2.2} />}
            onClick={handleCreateClick}
          >
            Plan a Trip
          </Button>
        </div>

        {/* Mobile Hamburger Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="btn-ghost mobile-menu-btn"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0.5rem'
          }}
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div
          style={{
            position: 'absolute',
            top: 'var(--navbar-height)',
            left: 0,
            right: 0,
            backgroundColor: 'var(--bg-surface)',
            borderBottom: '1px solid var(--border-light)',
            boxShadow: 'var(--shadow-lg)',
            padding: '1.5rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.25rem',
            animation: 'slideDown 0.2s ease-out'
          }}
        >
          <Link
            to="/explore"
            style={{
              fontSize: '1rem',
              fontWeight: isCurrent('/explore') ? 700 : 500,
              color: isCurrent('/explore') ? 'var(--accent-primary)' : 'var(--text-primary)'
            }}
          >
            Explore Destinations
          </Link>
          <Link
            to="/trips"
            style={{
              fontSize: '1rem',
              fontWeight: isCurrent('/trips') ? 700 : 500,
              color: isCurrent('/trips') ? 'var(--accent-primary)' : 'var(--text-primary)'
            }}
          >
            My Trips
          </Link>
          <Link
            to="/calendar"
            style={{
              fontSize: '1rem',
              fontWeight: isCurrent('/calendar') ? 700 : 500,
              color: isCurrent('/calendar') ? 'var(--accent-primary)' : 'var(--text-primary)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}
          >
            <CalendarIcon size={16} /> Trip Calendar
          </Link>
          <Link
            to="/saved"
            style={{
              fontSize: '1rem',
              fontWeight: isCurrent('/saved') ? 700 : 500,
              color: isCurrent('/saved') ? 'var(--accent-primary)' : 'var(--text-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Bookmark size={16} /> Wishlist
            </span>
            {savedCount > 0 && (
              <span
                style={{
                  backgroundColor: 'var(--accent-primary-subtle)',
                  color: 'var(--accent-primary)',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  padding: '2px 8px',
                  borderRadius: 'var(--radius-full)'
                }}
              >
                {savedCount}
              </span>
            )}
          </Link>

          {/* Mobile Auth Links */}
          <div
            style={{
              paddingTop: '1rem',
              borderTop: '1px solid var(--border-light)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.75rem'
            }}
          >
            {user ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Link
                  to="/profile"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    fontSize: '0.95rem',
                    fontWeight: 600,
                    color: 'var(--text-primary)'
                  }}
                >
                  <User size={16} />
                  <span>Profile & Settings</span>
                </Link>
                <button
                  type="button"
                  onClick={() => signOut()}
                  style={{
                    fontSize: '0.85rem',
                    color: 'var(--accent-primary)',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                <Button
                  variant="secondary"
                  size="sm"
                  icon={<LogIn size={15} />}
                  style={{ flex: 1 }}
                  onClick={() => {
                    setMobileMenuOpen(false);
                    navigate('/login');
                  }}
                >
                  Log In
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  icon={<UserPlus size={15} />}
                  style={{ flex: 1 }}
                  onClick={() => {
                    setMobileMenuOpen(false);
                    navigate('/signup');
                  }}
                >
                  Sign Up / Get Started
                </Button>
              </div>
            )}
          </div>

          <div
            style={{
              paddingTop: '0.75rem',
              borderTop: '1px solid var(--border-light)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '1rem'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Globe size={16} color="var(--text-muted)" />
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as SupportedCurrency)}
                style={{
                  fontWeight: 600,
                  fontSize: '0.875rem'
                }}
              >
                {Object.keys(rates).map((c) => (
                  <option key={c} value={c}>
                    {c} ({rates[c as SupportedCurrency].symbol})
                  </option>
                ))}
              </select>
            </div>

            <Button
              variant="secondary"
              size="sm"
              icon={<Plus size={16} />}
              onClick={handleCreateClick}
            >
              Plan a Trip
            </Button>
          </div>
        </div>
      )}

      <style>{`
        @media (min-width: 768px) {
          .desktop-nav { display: flex !important; }
          .desktop-actions { display: flex !important; }
          .mobile-menu-btn { display: none !important; }
        }
      `}</style>
    </header>
  );
};

import React, { useState } from 'react';
import {
  Globe,
  RotateCcw,
  Compass,
  Bookmark,
  Calendar,
  CheckCircle2,
  Sliders
} from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';
import { useTrip } from '../context/TripContext';
import { useSaved } from '../context/SavedContext';
import { Button } from '../components/common/Button';
import type { SupportedCurrency } from '../types';

export const ProfilePage: React.FC = () => {
  const { currency, setCurrency, rates } = useCurrency();
  const { trips, resetDemoData } = useTrip();
  const { savedItems } = useSaved();

  const [resetting, setResetting] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Calculate statistics across all user trips
  const totalTripsCount = trips.length;
  const totalDaysPlanned = trips.reduce((sum, t) => sum + t.itineraryDays.length, 0);
  const totalActivitiesCount = trips.reduce(
    (sum, t) => sum + t.itineraryDays.reduce((acc, d) => acc + d.activities.length, 0),
    0
  );
  const totalSavedCount = savedItems.length;

  const handleReset = async () => {
    if (confirm('Reset your itineraries and local storage to the original sample dataset?')) {
      setResetting(true);
      await resetDemoData();
      setResetting(false);
      setToastMsg('Reset demo data successfully!');
      setTimeout(() => setToastMsg(null), 3500);
    }
  };

  return (
    <div style={{ padding: '3rem 0 6rem 0' }}>
      <div className="container" style={{ maxWidth: '820px' }}>
        {/* Toast Feedback */}
        {toastMsg && (
          <div
            style={{
              position: 'fixed',
              bottom: '2rem',
              right: '2rem',
              zIndex: 1500,
              backgroundColor: 'var(--bg-dark)',
              color: '#FFFFFF',
              padding: '0.85rem 1.25rem',
              borderRadius: 'var(--radius-md)',
              boxShadow: 'var(--shadow-lg)',
              fontSize: '0.875rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              border: '1px solid var(--border-dark)'
            }}
          >
            <CheckCircle2 size={16} color="#4ADE80" />
            <span>{toastMsg}</span>
          </div>
        )}

        {/* Page Header */}
        <div style={{ marginBottom: '2.5rem' }}>
          <span className="eyebrow" style={{ marginBottom: '0.4rem' }}>
            Traveler Preferences
          </span>
          <h1 className="editorial-title-page">Account & Settings</h1>
          <p className="lead-text" style={{ maxWidth: '620px', marginTop: '0.5rem' }}>
            Manage your display currency, review travel statistics, and customize application preferences.
          </p>
        </div>

        {/* Statistics Strip */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
            gap: '1rem',
            marginBottom: '2.5rem'
          }}
        >
          <div className="card" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--accent-primary)', marginBottom: '0.35rem' }}>
              <Compass size={16} />
              <span className="text-xs font-bold uppercase">Itineraries</span>
            </div>
            <div style={{ fontSize: '1.75rem', fontWeight: 700, fontFamily: 'var(--font-display)' }}>
              {totalTripsCount}
            </div>
            <span className="text-xs text-secondary">Active trips</span>
          </div>

          <div className="card" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--accent-gold)', marginBottom: '0.35rem' }}>
              <Calendar size={16} />
              <span className="text-xs font-bold uppercase">Days Planned</span>
            </div>
            <div style={{ fontSize: '1.75rem', fontWeight: 700, fontFamily: 'var(--font-display)' }}>
              {totalDaysPlanned}
            </div>
            <span className="text-xs text-secondary">Across all journeys</span>
          </div>

          <div className="card" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--accent-ocean)', marginBottom: '0.35rem' }}>
              <Sliders size={16} />
              <span className="text-xs font-bold uppercase">Activities</span>
            </div>
            <div style={{ fontSize: '1.75rem', fontWeight: 700, fontFamily: 'var(--font-display)' }}>
              {totalActivitiesCount}
            </div>
            <span className="text-xs text-secondary">Scheduled items</span>
          </div>

          <div className="card" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--accent-terracotta)', marginBottom: '0.35rem' }}>
              <Bookmark size={16} />
              <span className="text-xs font-bold uppercase">Wishlist</span>
            </div>
            <div style={{ fontSize: '1.75rem', fontWeight: 700, fontFamily: 'var(--font-display)' }}>
              {totalSavedCount}
            </div>
            <span className="text-xs text-secondary">Saved destinations</span>
          </div>
        </div>

        {/* Currency Settings Card */}
        <div className="card" style={{ padding: '1.75rem', marginBottom: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1.25rem' }}>
            <Globe size={20} color="var(--accent-primary)" />
            <h3 className="editorial-title-card" style={{ fontSize: '1.2rem', margin: 0 }}>
              Preferred Display Currency
            </h3>
          </div>

          <p className="text-sm text-secondary" style={{ marginBottom: '1.5rem' }}>
            Select your preferred currency for estimating destination costs, daily budgets, and trip totals.
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
              gap: '0.75rem',
              marginBottom: '1.5rem'
            }}
          >
            {(Object.keys(rates) as SupportedCurrency[]).map((currCode) => {
              const rateObj = rates[currCode];
              const isSelected = currency === currCode;

              return (
                <div
                  key={currCode}
                  onClick={() => setCurrency(currCode)}
                  style={{
                    padding: '1rem',
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: isSelected ? 'var(--bg-dark)' : 'var(--bg-secondary)',
                    color: isSelected ? '#FFFFFF' : 'var(--text-primary)',
                    border: `1.5px solid ${isSelected ? 'var(--bg-dark)' : 'var(--border-light)'}`,
                    cursor: 'pointer',
                    transition: 'all var(--transition-fast)'
                  }}
                >
                  <div style={{ fontSize: '1.25rem', fontWeight: 700, fontFamily: 'var(--font-display)' }}>
                    {rateObj.symbol} {currCode}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: isSelected ? 'rgba(255,255,255,0.7)' : 'var(--text-secondary)' }}>
                    {rateObj.name}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Data Reset & Storage Management Card */}
        <div className="card" style={{ padding: '1.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1rem' }}>
            <RotateCcw size={20} color="var(--accent-terracotta)" />
            <h3 className="editorial-title-card" style={{ fontSize: '1.2rem', margin: 0 }}>
              Local Storage & Demo State
            </h3>
          </div>

          <p className="text-sm text-secondary" style={{ marginBottom: '1.5rem' }}>
            GlobeTrotter stores your itineraries and wishlist directly in your browser. You can reset to the original curated sample itineraries at any time.
          </p>

          <Button
            variant="secondary"
            loading={resetting}
            icon={<RotateCcw size={15} />}
            onClick={handleReset}
          >
            Reset Demo Data to Sample State
          </Button>
        </div>
      </div>
    </div>
  );
};

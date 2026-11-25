import React, { useState } from 'react';
import type { Trip } from '../../types';
import { useCurrency } from '../../context/CurrencyContext';
import {
  Bed,
  Utensils,
  Plane,
  ShieldCheck,
  Sliders,
  CheckCircle2
} from 'lucide-react';
import { Button } from '../common/Button';

interface BudgetBreakdownViewProps {
  trip: Trip;
  onUpdateTrip: (updatedTrip: Trip) => Promise<Trip>;
}

export const BudgetBreakdownView: React.FC<BudgetBreakdownViewProps> = ({
  trip,
  onUpdateTrip
}) => {
  const { formatPrice } = useCurrency();

  const totalDays = Math.max(1, trip.itineraryDays.length);
  const totalNights = Math.max(1, totalDays - 1);
  const travelers = trip.travelersCount || 1;

  // Custom cost state
  const [accomPerNight, setAccomPerNight] = useState(trip.customCosts?.accommodationPerNightUSD || 140);
  const [foodPerDay, setFoodPerDay] = useState(trip.customCosts?.foodPerDayUSD || 60);
  const [transportUSD, setTransportUSD] = useState(trip.customCosts?.transportUSD || 150);
  const [otherUSD, setOtherUSD] = useState(trip.customCosts?.otherUSD || 50);
  const [viewMode, setViewMode] = useState<'total' | 'perPerson'>('total');
  const [savedFeedback, setSavedFeedback] = useState(false);
  const [saving, setSaving] = useState(false);

  // Activities total calculated directly from days
  const activitiesTotal = trip.itineraryDays.reduce(
    (acc, day) => acc + day.activities.reduce((sum, act) => sum + (act.costUSD || 0), 0),
    0
  );

  const accomTotal = accomPerNight * totalNights;
  const foodTotal = foodPerDay * totalDays * travelers;
  const grandTotal = activitiesTotal + accomTotal + foodTotal + transportUSD + otherUSD;
  const costPerPerson = Math.round(grandTotal / travelers);

  // Category percentages
  const actPct = Math.round((activitiesTotal / grandTotal) * 100) || 0;
  const accomPct = Math.round((accomTotal / grandTotal) * 100) || 0;
  const foodPct = Math.round((foodTotal / grandTotal) * 100) || 0;
  const transPct = Math.round((transportUSD / grandTotal) * 100) || 0;
  const otherPct = Math.max(0, 100 - (actPct + accomPct + foodPct + transPct));

  const handleSavePreferences = async () => {
    setSaving(true);
    try {
      const updated: Trip = {
        ...trip,
        customCosts: {
          accommodationPerNightUSD: accomPerNight,
          foodPerDayUSD: foodPerDay,
          transportUSD,
          otherUSD
        }
      };
      await onUpdateTrip(updated);
      setSavedFeedback(true);
      setTimeout(() => setSavedFeedback(false), 3000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ maxWidth: '860px' }}>
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          marginBottom: '2rem',
          flexWrap: 'wrap',
          gap: '1rem'
        }}
      >
        <div>
          <span className="eyebrow" style={{ marginBottom: '0.35rem' }}>
            Interactive Financial Engine
          </span>
          <h2 className="editorial-title-section">Budget Breakdown & Expense Tuning</h2>
          <p className="lead-text" style={{ fontSize: '0.95rem', marginTop: '0.25rem' }}>
            Tune accommodation tiers, daily meals, and transit to calculate realistic expenses in your chosen currency.
          </p>
        </div>

        {/* View mode toggle */}
        <div
          style={{
            display: 'flex',
            backgroundColor: 'var(--bg-secondary)',
            padding: '3px',
            borderRadius: 'var(--radius-full)',
            border: '1px solid var(--border-light)'
          }}
        >
          <button
            type="button"
            onClick={() => setViewMode('total')}
            style={{
              padding: '0.35rem 0.85rem',
              borderRadius: 'var(--radius-full)',
              fontSize: '0.8125rem',
              fontWeight: viewMode === 'total' ? 700 : 500,
              backgroundColor: viewMode === 'total' ? 'var(--bg-surface)' : 'transparent',
              color: viewMode === 'total' ? 'var(--text-primary)' : 'var(--text-secondary)',
              border: 'none',
              boxShadow: viewMode === 'total' ? 'var(--shadow-xs)' : 'none',
              cursor: 'pointer'
            }}
          >
            Total Trip
          </button>
          <button
            type="button"
            onClick={() => setViewMode('perPerson')}
            style={{
              padding: '0.35rem 0.85rem',
              borderRadius: 'var(--radius-full)',
              fontSize: '0.8125rem',
              fontWeight: viewMode === 'perPerson' ? 700 : 500,
              backgroundColor: viewMode === 'perPerson' ? 'var(--bg-surface)' : 'transparent',
              color: viewMode === 'perPerson' ? 'var(--text-primary)' : 'var(--text-secondary)',
              border: 'none',
              boxShadow: viewMode === 'perPerson' ? 'var(--shadow-xs)' : 'none',
              cursor: 'pointer'
            }}
          >
            Per Traveler
          </button>
        </div>
      </div>

      {/* Hero Grand Total Highlight Card */}
      <div
        className="card"
        style={{
          backgroundColor: 'var(--bg-secondary)',
          padding: '1.75rem',
          marginBottom: '2rem',
          border: '1px solid var(--border-light)',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1.5rem'
        }}
      >
        <div>
          <span className="text-xs font-bold text-secondary uppercase" style={{ letterSpacing: '0.08em' }}>
            {viewMode === 'total' ? 'Grand Estimated Total' : 'Estimated Cost per Traveler'}
          </span>
          <div
            style={{
              fontSize: '2.4rem',
              fontWeight: 700,
              fontFamily: 'var(--font-display)',
              color: 'var(--accent-primary)',
              marginTop: '0.2rem'
            }}
          >
            {formatPrice(viewMode === 'total' ? grandTotal : costPerPerson)}
          </div>
          <span className="text-xs text-secondary">
            ~{formatPrice(Math.round((viewMode === 'total' ? grandTotal : costPerPerson) / totalDays))} per day
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', borderLeft: '1px solid var(--border-light)', paddingLeft: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8125rem', marginBottom: '0.4rem' }}>
            <span className="text-secondary">Duration:</span>
            <strong>{totalDays} Days ({totalNights} Nights)</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8125rem', marginBottom: '0.4rem' }}>
            <span className="text-secondary">Travelers:</span>
            <strong>{travelers} {travelers === 1 ? 'Explorer' : 'Explorers'}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8125rem' }}>
            <span className="text-secondary">Scheduled Items:</span>
            <strong>{trip.itineraryDays.reduce((s, d) => s + d.activities.length, 0)} activities</strong>
          </div>
        </div>
      </div>

      {/* Visual Category Proportion Bar */}
      <div style={{ marginBottom: '2.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: 600, marginBottom: '0.5rem' }}>
          <span>Budget Distribution</span>
          <span className="text-secondary">100% Total</span>
        </div>

        <div
          style={{
            height: '14px',
            borderRadius: 'var(--radius-full)',
            overflow: 'hidden',
            display: 'flex',
            backgroundColor: 'var(--bg-secondary)',
            marginBottom: '0.75rem'
          }}
        >
          <div style={{ width: `${accomPct}%`, backgroundColor: '#D85637' }} title={`Accommodation: ${accomPct}%`} />
          <div style={{ width: `${foodPct}%`, backgroundColor: '#C6923C' }} title={`Food & Dining: ${foodPct}%`} />
          <div style={{ width: `${actPct}%`, backgroundColor: '#204569' }} title={`Activities: ${actPct}%`} />
          <div style={{ width: `${transPct}%`, backgroundColor: '#2A7B62' }} title={`Transit: ${transPct}%`} />
          <div style={{ width: `${otherPct}%`, backgroundColor: '#71717A' }} title={`Other: ${otherPct}%`} />
        </div>

        {/* Legend */}
        <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap', fontSize: '0.75rem' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <span style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: '#D85637' }} />
            Accommodation ({accomPct}%)
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <span style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: '#C6923C' }} />
            Food & Dining ({foodPct}%)
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <span style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: '#204569' }} />
            Activities ({actPct}%)
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <span style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: '#2A7B62' }} />
            Transit ({transPct}%)
          </span>
        </div>
      </div>

      {/* Interactive Sliders Form */}
      <div
        className="card"
        style={{
          padding: '1.5rem',
          marginBottom: '2.5rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.5rem'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h3 className="editorial-title-card" style={{ fontSize: '1.15rem' }}>
            Customize Expense Estimates
          </h3>
          <span className="text-xs text-muted">Adjust to match your travel style</span>
        </div>

        {/* Accommodation Slider */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
            <label className="text-xs font-semibold text-secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Bed size={14} color="var(--accent-primary)" /> Accommodation Per Night
            </label>
            <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--accent-primary)' }}>
              {formatPrice(accomPerNight)} / night ({formatPrice(accomTotal)} total)
            </span>
          </div>
          <input
            type="range"
            min="30"
            max="600"
            step="10"
            value={accomPerNight}
            onChange={(e) => setAccomPerNight(Number(e.target.value))}
            style={{ width: '100%', cursor: 'pointer', accentColor: 'var(--accent-primary)' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
            <span>$30 Hostel</span>
            <span>$140 Standard Hotel</span>
            <span>$350+ Boutique Luxury</span>
          </div>
        </div>

        {/* Food & Dining Slider */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
            <label className="text-xs font-semibold text-secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Utensils size={14} color="var(--accent-gold)" /> Food & Dining Per Person / Day
            </label>
            <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--accent-gold)' }}>
              {formatPrice(foodPerDay)} / day ({formatPrice(foodTotal)} total)
            </span>
          </div>
          <input
            type="range"
            min="15"
            max="250"
            step="5"
            value={foodPerDay}
            onChange={(e) => setFoodPerDay(Number(e.target.value))}
            style={{ width: '100%', cursor: 'pointer', accentColor: 'var(--accent-gold)' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
            <span>$15 Street Eats</span>
            <span>$60 Bistros & Cafés</span>
            <span>$150+ Fine Dining</span>
          </div>
        </div>

        {/* Transit Total Slider */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
            <label className="text-xs font-semibold text-secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Plane size={14} color="var(--accent-ocean)" /> Transit, Flights & Trains Total
            </label>
            <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--accent-ocean)' }}>
              {formatPrice(transportUSD)} total
            </span>
          </div>
          <input
            type="range"
            min="20"
            max="1200"
            step="20"
            value={transportUSD}
            onChange={(e) => setTransportUSD(Number(e.target.value))}
            style={{ width: '100%', cursor: 'pointer', accentColor: 'var(--accent-ocean)' }}
          />
        </div>

        {/* Other Buffer */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
            <label className="text-xs font-semibold text-secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <ShieldCheck size={14} color="var(--accent-forest)" /> Souvenirs & Emergency Buffer
            </label>
            <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--accent-forest)' }}>
              {formatPrice(otherUSD)} total
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="500"
            step="10"
            value={otherUSD}
            onChange={(e) => setOtherUSD(Number(e.target.value))}
            style={{ width: '100%', cursor: 'pointer', accentColor: 'var(--accent-forest)' }}
          />
        </div>

        {/* Save Custom Budget CTA */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '1rem', paddingTop: '0.5rem', borderTop: '1px solid var(--border-light)' }}>
          {savedFeedback && (
            <span style={{ fontSize: '0.8125rem', color: 'var(--accent-forest)', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 600 }}>
              <CheckCircle2 size={15} /> Saved to Itinerary!
            </span>
          )}

          <Button
            variant="primary"
            size="sm"
            loading={saving}
            icon={<Sliders size={14} />}
            onClick={handleSavePreferences}
          >
            Save Budget Profile
          </Button>
        </div>
      </div>
    </div>
  );
};

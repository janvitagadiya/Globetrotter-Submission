import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  Compass,
  MapPin,
  Sliders,
  TrendingUp,
  Clock,
  DollarSign,
  Search,
  ArrowUpRight,
  Shield,
  Eye,
  X
} from 'lucide-react';
import { Button } from '../components/common/Button';
import { useCurrency } from '../context/CurrencyContext';
import { CITIES_DATA } from '../data/citiesData';
import { ACTIVITIES_DATA } from '../data/activitiesData';

// Mock Registered Users Dataset
interface AdminUser {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  country: string;
  role: 'Explorer' | 'Curator' | 'Admin';
  tripsCount: number;
  savedCount: number;
  joinedDate: string;
  status: 'Active' | 'Verified' | 'Suspended';
  recentTrip?: {
    id: string;
    title: string;
    dates: string;
  };
}

const MOCK_ADMIN_USERS: AdminUser[] = [
  {
    id: 'usr-1',
    name: 'Elena Rostova',
    email: 'elena.rostova@globetrotter.com',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
    country: 'Italy',
    role: 'Explorer',
    tripsCount: 4,
    savedCount: 12,
    joinedDate: '2026-08-12',
    status: 'Verified',
    recentTrip: { id: 'trip-euro-classic', title: 'Romantic Grand Tour: Paris & Amsterdam', dates: 'Sep 10 – Sep 15' }
  },
  {
    id: 'usr-2',
    name: 'Marcus Vance',
    email: 'marcus.vance@expedition.org',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
    country: 'United States',
    role: 'Curator',
    tripsCount: 7,
    savedCount: 28,
    joinedDate: '2026-07-29',
    status: 'Verified',
    recentTrip: { id: 'trip-japan-odyssey', title: 'Japan Odyssey: Tokyo Neon to Kyoto Zen', dates: 'Oct 15 – Oct 21' }
  },
  {
    id: 'usr-3',
    name: 'Aoi Tanaka',
    email: 'aoi.tanaka@kyoto-travel.jp',
    avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=300&q=80',
    country: 'Japan',
    role: 'Explorer',
    tripsCount: 2,
    savedCount: 8,
    joinedDate: '2026-09-02',
    status: 'Active',
    recentTrip: { id: 'trip-japan-odyssey', title: 'Japan Odyssey: Tokyo Neon to Kyoto Zen', dates: 'Oct 15 – Oct 21' }
  },
  {
    id: 'usr-4',
    name: 'Julian Sommer',
    email: 'julian.sommer@berlin-design.de',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
    country: 'Germany',
    role: 'Explorer',
    tripsCount: 5,
    savedCount: 19,
    joinedDate: '2026-06-14',
    status: 'Verified',
    recentTrip: { id: 'trip-euro-classic', title: 'Romantic Grand Tour: Paris & Amsterdam', dates: 'Sep 10 – Sep 15' }
  },
  {
    id: 'usr-5',
    name: 'Sofia Al-Mansoor',
    email: 'sofia.mansoor@voyages.ae',
    avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=300&q=80',
    country: 'United Arab Emirates',
    role: 'Admin',
    tripsCount: 9,
    savedCount: 34,
    joinedDate: '2026-05-10',
    status: 'Verified',
    recentTrip: { id: 'trip-euro-classic', title: 'Romantic Grand Tour: Paris & Amsterdam', dates: 'Sep 10 – Sep 15' }
  },
  {
    id: 'usr-6',
    name: 'Chloe Tremblay',
    email: 'chloe.tremblay@quebec-voyage.ca',
    avatarUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=300&q=80',
    country: 'Canada',
    role: 'Explorer',
    tripsCount: 1,
    savedCount: 4,
    joinedDate: '2026-09-10',
    status: 'Active'
  }
];

// Monthly Growth Trend Data for Line Chart
const MONTHLY_GROWTH_DATA = [
  { month: 'Apr', users: 320, trips: 450 },
  { month: 'May', users: 580, trips: 890 },
  { month: 'Jun', users: 920, trips: 1420 },
  { month: 'Jul', users: 1450, trips: 2340 },
  { month: 'Aug', users: 2180, trips: 3680 },
  { month: 'Sep', users: 2840, trips: 5120 }
];

export const AdminDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { formatPrice } = useCurrency();

  // Active section tab: 'overview' | 'users' | 'destinations' | 'activities'
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'destinations' | 'activities'>('overview');

  // Search & Filter state for Users
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);

  // Filtered Users
  const filteredUsers = useMemo(() => {
    return MOCK_ADMIN_USERS.filter((u) => {
      const matchesQuery =
        u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.country.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesRole = roleFilter === 'all' || u.role.toLowerCase() === roleFilter.toLowerCase();
      return matchesQuery && matchesRole;
    });
  }, [searchQuery, roleFilter]);

  // Ranked Cities Data (Sorted by Popularity)
  const rankedCities = useMemo(() => {
    return [...CITIES_DATA].sort((a, b) => b.popularity - a.popularity);
  }, []);

  // Ranked Activities (Calculated mock popularity scores)
  const rankedActivities = useMemo(() => {
    return [...ACTIVITIES_DATA]
      .map((act, idx) => ({
        ...act,
        bookingsCount: Math.max(140, 850 - idx * 28),
        satisfaction: (98 - (idx % 5) * 1.5).toFixed(1)
      }))
      .sort((a, b) => b.bookingsCount - a.bookingsCount)
      .slice(0, 10);
  }, []);

  // Summary Metrics
  const summaryMetrics = {
    totalUsers: 2840,
    totalTrips: 5120,
    activeCities: CITIES_DATA.length,
    totalActivities: ACTIVITIES_DATA.length,
    avgDurationDays: '5.8',
    avgBudgetUSD: 1420
  };

  return (
    <div style={{ padding: '3rem 0 6rem 0', minHeight: '90vh' }}>
      <div className="container">
        {/* Admin Bar Notice */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.35rem 0.85rem',
            borderRadius: 'var(--radius-full)',
            backgroundColor: 'var(--accent-gold-subtle)',
            border: '1px solid rgba(198, 146, 60, 0.3)',
            color: 'var(--accent-gold)',
            fontSize: '0.75rem',
            fontWeight: 700,
            fontFamily: 'var(--font-display)',
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            marginBottom: '1rem'
          }}
        >
          <Shield size={13} />
          <span>Admin Intelligence & Analytics • Demo Dataset</span>
        </div>

        {/* Page Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            marginBottom: '2.5rem',
            flexWrap: 'wrap',
            gap: '1.5rem'
          }}
        >
          <div>
            <span className="eyebrow" style={{ marginBottom: '0.4rem' }}>
              Platform Overview
            </span>
            <h1 className="editorial-title-page">Admin Dashboard</h1>
            <p className="lead-text" style={{ maxWidth: '640px', marginTop: '0.4rem' }}>
              Real-time platform metrics, traveler management, city popularity rankings, and itinerary analytics.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Button variant="secondary" onClick={() => navigate('/trips')}>
              View Public Trips
            </Button>
            <Button variant="primary" onClick={() => navigate('/explore')}>
              Browse Destinations
            </Button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div
          style={{
            display: 'flex',
            gap: '0.5rem',
            borderBottom: '1px solid var(--border-light)',
            marginBottom: '2.5rem',
            overflowX: 'auto',
            paddingBottom: '2px'
          }}
        >
          {[
            { id: 'overview', label: 'Analytics Overview', icon: <TrendingUp size={16} /> },
            { id: 'users', label: 'User Directory', icon: <Users size={16} /> },
            { id: 'destinations', label: 'Destination Rankings', icon: <MapPin size={16} /> },
            { id: 'activities', label: 'Activity Performance', icon: <Sliders size={16} /> }
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.75rem 1.25rem',
                  fontFamily: 'var(--font-display)',
                  fontSize: '0.875rem',
                  fontWeight: isActive ? 700 : 500,
                  color: isActive ? 'var(--accent-primary)' : 'var(--text-secondary)',
                  borderBottom: `2.5px solid ${isActive ? 'var(--accent-primary)' : 'transparent'}`,
                  backgroundColor: 'transparent',
                  cursor: 'pointer',
                  transition: 'all var(--transition-fast)',
                  whiteSpace: 'nowrap'
                }}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* ========================================================================= */}
        {/* SUMMARY STATS GRID (Always Visible) */}
        {/* ========================================================================= */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '1.25rem',
            marginBottom: '2.5rem'
          }}
        >
          <div className="card" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <span className="text-xs font-bold uppercase" style={{ color: 'var(--text-muted)' }}>Registered Explorers</span>
              <Users size={16} color="var(--accent-primary)" />
            </div>
            <div style={{ fontSize: '1.85rem', fontWeight: 700, fontFamily: 'var(--font-display)' }}>
              {summaryMetrics.totalUsers.toLocaleString()}
            </div>
            <span style={{ fontSize: '0.75rem', color: '#10B981', fontWeight: 600 }}>
              ↑ +18.4% this month
            </span>
          </div>

          <div className="card" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <span className="text-xs font-bold uppercase" style={{ color: 'var(--text-muted)' }}>Itineraries Created</span>
              <Compass size={16} color="var(--accent-ocean)" />
            </div>
            <div style={{ fontSize: '1.85rem', fontWeight: 700, fontFamily: 'var(--font-display)' }}>
              {summaryMetrics.totalTrips.toLocaleString()}
            </div>
            <span style={{ fontSize: '0.75rem', color: '#10B981', fontWeight: 600 }}>
              ↑ +24.1% MoM
            </span>
          </div>

          <div className="card" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <span className="text-xs font-bold uppercase" style={{ color: 'var(--text-muted)' }}>Curated Cities</span>
              <MapPin size={16} color="var(--accent-forest)" />
            </div>
            <div style={{ fontSize: '1.85rem', fontWeight: 700, fontFamily: 'var(--font-display)' }}>
              {summaryMetrics.activeCities}
            </div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              Across 3 continents
            </span>
          </div>

          <div className="card" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <span className="text-xs font-bold uppercase" style={{ color: 'var(--text-muted)' }}>Catalog Activities</span>
              <Sliders size={16} color="var(--accent-gold)" />
            </div>
            <div style={{ fontSize: '1.85rem', fontWeight: 700, fontFamily: 'var(--font-display)' }}>
              {summaryMetrics.totalActivities}
            </div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              Hand-verified guides
            </span>
          </div>

          <div className="card" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <span className="text-xs font-bold uppercase" style={{ color: 'var(--text-muted)' }}>Avg Duration</span>
              <Clock size={16} color="var(--accent-primary)" />
            </div>
            <div style={{ fontSize: '1.85rem', fontWeight: 700, fontFamily: 'var(--font-display)' }}>
              {summaryMetrics.avgDurationDays} Days
            </div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              2.3 cities / journey
            </span>
          </div>

          <div className="card" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <span className="text-xs font-bold uppercase" style={{ color: 'var(--text-muted)' }}>Avg Trip Budget</span>
              <DollarSign size={16} color="var(--accent-ocean)" />
            </div>
            <div style={{ fontSize: '1.85rem', fontWeight: 700, fontFamily: 'var(--font-display)' }}>
              {formatPrice(summaryMetrics.avgBudgetUSD)}
            </div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              Per traveler estimate
            </span>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* TAB 1: OVERVIEW & ANALYTICS CHARTS */}
        {/* ========================================================================= */}
        {activeTab === 'overview' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
            {/* Chart 1: User Registrations & Itineraries Created Line/Area Chart */}
            <div className="card" style={{ padding: '2rem', backgroundColor: 'var(--bg-surface)' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '1.5rem',
                  flexWrap: 'wrap',
                  gap: '1rem'
                }}
              >
                <div>
                  <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', fontWeight: 600 }}>
                    Growth Trajectory: Users & Itineraries
                  </h3>
                  <p className="text-sm text-secondary">
                    Monthly active registrations alongside itineraries created over the last 6 months.
                  </p>
                </div>

                {/* Legend */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', fontSize: '0.8125rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <span style={{ width: 12, height: 12, borderRadius: 'var(--radius-xs)', backgroundColor: 'var(--accent-primary)' }} />
                    <span style={{ fontWeight: 600 }}>Itineraries ({MONTHLY_GROWTH_DATA[MONTHLY_GROWTH_DATA.length - 1].trips})</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <span style={{ width: 12, height: 12, borderRadius: 'var(--radius-xs)', backgroundColor: 'var(--accent-ocean)' }} />
                    <span style={{ fontWeight: 600 }}>Users ({MONTHLY_GROWTH_DATA[MONTHLY_GROWTH_DATA.length - 1].users})</span>
                  </div>
                </div>
              </div>

              {/* Pure Responsive SVG Line Chart */}
              <div style={{ width: '100%', overflowX: 'auto' }}>
                <svg
                  viewBox="0 0 800 280"
                  style={{ width: '100%', height: 'auto', minWidth: '600px', display: 'block' }}
                >
                  <defs>
                    <linearGradient id="tripsGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--accent-primary)" stopOpacity="0.35" />
                      <stop offset="100%" stopColor="var(--accent-primary)" stopOpacity="0.0" />
                    </linearGradient>
                    <linearGradient id="usersGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--accent-ocean)" stopOpacity="0.3" />
                      <stop offset="100%" stopColor="var(--accent-ocean)" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  {/* Horizontal Grid lines */}
                  {[50, 100, 150, 200, 250].map((y) => (
                    <line
                      key={y}
                      x1="40"
                      y1={y}
                      x2="760"
                      y2={y}
                      stroke="var(--border-light)"
                      strokeDasharray="4 4"
                    />
                  ))}

                  {/* Area Under Curves */}
                  <polygon
                    points="60,250 180,215 300,175 420,130 540,80 660,35 660,250 60,250"
                    fill="url(#tripsGrad)"
                  />
                  <polygon
                    points="60,250 180,230 300,205 420,170 540,125 660,95 660,250 60,250"
                    fill="url(#usersGrad)"
                  />

                  {/* Trips Line (Terracotta) */}
                  <polyline
                    fill="none"
                    stroke="var(--accent-primary)"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points="60,225 180,195 300,155 420,110 540,65 660,35"
                  />

                  {/* Users Line (Ocean Blue) */}
                  <polyline
                    fill="none"
                    stroke="var(--accent-ocean)"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points="60,240 180,220 300,190 420,150 540,115 660,95"
                  />

                  {/* Data Points with tooltips */}
                  {MONTHLY_GROWTH_DATA.map((d, idx) => {
                    const x = 60 + idx * 120;
                    const tripsY = 225 - idx * 38;
                    const usersY = 240 - idx * 29;

                    return (
                      <g key={d.month}>
                        {/* Month Label */}
                        <text
                          x={x}
                          y="270"
                          textAnchor="middle"
                          fill="var(--text-secondary)"
                          fontSize="12"
                          fontFamily="var(--font-display)"
                          fontWeight="600"
                        >
                          {d.month}
                        </text>

                        {/* Trips Point */}
                        <circle cx={x} cy={tripsY} r="5" fill="#FFFFFF" stroke="var(--accent-primary)" strokeWidth="3" />
                        <text x={x} y={tripsY - 10} textAnchor="middle" fill="var(--accent-primary)" fontSize="10" fontWeight="700">
                          {d.trips}
                        </text>

                        {/* Users Point */}
                        <circle cx={x} cy={usersY} r="5" fill="#FFFFFF" stroke="var(--accent-ocean)" strokeWidth="3" />
                        <text x={x} y={usersY + 18} textAnchor="middle" fill="var(--accent-ocean)" fontSize="10" fontWeight="700">
                          {d.users}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>

            {/* Quick Preview Columns: Top Destinations + Top Activities */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
              {/* Popular Cities Mini Chart */}
              <div className="card" style={{ padding: '1.75rem', backgroundColor: 'var(--bg-surface)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
                  <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.2rem', fontWeight: 600 }}>
                    Top Cities by Explorer Demand
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab('destinations')}
                    style={{ fontSize: '0.8125rem', color: 'var(--accent-primary)', fontWeight: 600, cursor: 'pointer' }}
                  >
                    View All →
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {rankedCities.slice(0, 5).map((city, idx) => (
                    <div key={city.id}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.35rem' }}>
                        <span style={{ fontWeight: 600 }}>
                          #{idx + 1} {city.name}, {city.country}
                        </span>
                        <span style={{ color: 'var(--accent-primary)', fontWeight: 700 }}>
                          {city.popularity}% Score
                        </span>
                      </div>
                      {/* Bar Visualization */}
                      <div style={{ width: '100%', height: 8, backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                        <div
                          style={{
                            width: `${city.popularity}%`,
                            height: '100%',
                            backgroundColor: idx === 0 ? 'var(--accent-primary)' : idx === 1 ? 'var(--accent-ocean)' : 'var(--accent-gold)',
                            borderRadius: 'var(--radius-full)'
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Popular Activities Mini Chart */}
              <div className="card" style={{ padding: '1.75rem', backgroundColor: 'var(--bg-surface)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
                  <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.2rem', fontWeight: 600 }}>
                    Most Bookmarked Activities
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab('activities')}
                    style={{ fontSize: '0.8125rem', color: 'var(--accent-primary)', fontWeight: 600, cursor: 'pointer' }}
                  >
                    View All →
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {rankedActivities.slice(0, 5).map((act, idx) => (
                    <div key={act.id}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.35rem' }}>
                        <span style={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '240px' }}>
                          #{idx + 1} {act.name}
                        </span>
                        <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>
                          {act.bookingsCount} adds
                        </span>
                      </div>
                      <div style={{ width: '100%', height: 8, backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                        <div
                          style={{
                            width: `${(act.bookingsCount / 850) * 100}%`,
                            height: '100%',
                            backgroundColor: 'var(--accent-forest)',
                            borderRadius: 'var(--radius-full)'
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: USER MANAGEMENT */}
        {/* ========================================================================= */}
        {activeTab === 'users' && (
          <div className="card" style={{ padding: '1.75rem', backgroundColor: 'var(--bg-surface)' }}>
            {/* User Search & Filter Header */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '1.5rem',
                flexWrap: 'wrap',
                gap: '1rem'
              }}
            >
              <div>
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', fontWeight: 600 }}>
                  Explorer Directory ({filteredUsers.length})
                </h3>
                <p className="text-sm text-secondary">
                  Search travelers, inspect their itineraries, and manage account statuses.
                </p>
              </div>

              {/* Search Bar & Role Filter */}
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    backgroundColor: 'var(--bg-secondary)',
                    border: '1px solid var(--border-light)',
                    borderRadius: 'var(--radius-full)',
                    padding: '0.4rem 0.85rem',
                    minWidth: '220px'
                  }}
                >
                  <Search size={15} color="var(--text-muted)" style={{ marginRight: '0.5rem' }} />
                  <input
                    type="text"
                    placeholder="Search name, email, country..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    style={{ fontSize: '0.85rem', color: 'var(--text-primary)', width: '100%' }}
                  />
                </div>

                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  style={{
                    padding: '0.4rem 0.85rem',
                    backgroundColor: 'var(--bg-secondary)',
                    border: '1px solid var(--border-light)',
                    borderRadius: 'var(--radius-full)',
                    fontSize: '0.8125rem',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  <option value="all">All Roles</option>
                  <option value="explorer">Explorers</option>
                  <option value="curator">Curators</option>
                  <option value="admin">Admins</option>
                </select>
              </div>
            </div>

            {/* User Table */}
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-muted)' }}>
                    <th style={{ padding: '0.75rem 1rem', fontWeight: 600, fontSize: '0.75rem', textTransform: 'uppercase' }}>User</th>
                    <th style={{ padding: '0.75rem 1rem', fontWeight: 600, fontSize: '0.75rem', textTransform: 'uppercase' }}>Country</th>
                    <th style={{ padding: '0.75rem 1rem', fontWeight: 600, fontSize: '0.75rem', textTransform: 'uppercase' }}>Role</th>
                    <th style={{ padding: '0.75rem 1rem', fontWeight: 600, fontSize: '0.75rem', textTransform: 'uppercase' }}>Trips</th>
                    <th style={{ padding: '0.75rem 1rem', fontWeight: 600, fontSize: '0.75rem', textTransform: 'uppercase' }}>Wishlist</th>
                    <th style={{ padding: '0.75rem 1rem', fontWeight: 600, fontSize: '0.75rem', textTransform: 'uppercase' }}>Status</th>
                    <th style={{ padding: '0.75rem 1rem', fontWeight: 600, fontSize: '0.75rem', textTransform: 'uppercase' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((user) => (
                    <tr
                      key={user.id}
                      style={{
                        borderBottom: '1px solid var(--border-light)',
                        transition: 'background-color var(--transition-fast)'
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-secondary)')}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                    >
                      <td style={{ padding: '0.85rem 1rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <img
                            src={user.avatarUrl}
                            alt=""
                            style={{ width: 34, height: 34, borderRadius: 'var(--radius-full)', objectFit: 'cover' }}
                          />
                          <div>
                            <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{user.name}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{user.email}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: '0.85rem 1rem', color: 'var(--text-secondary)' }}>{user.country}</td>
                      <td style={{ padding: '0.85rem 1rem' }}>
                        <span
                          style={{
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            padding: '2px 8px',
                            borderRadius: 'var(--radius-full)',
                            backgroundColor: user.role === 'Admin' ? 'var(--accent-primary-subtle)' : 'var(--bg-secondary)',
                            color: user.role === 'Admin' ? 'var(--accent-primary)' : 'var(--text-secondary)'
                          }}
                        >
                          {user.role}
                        </span>
                      </td>
                      <td style={{ padding: '0.85rem 1rem', fontWeight: 600 }}>{user.tripsCount}</td>
                      <td style={{ padding: '0.85rem 1rem', color: 'var(--text-secondary)' }}>{user.savedCount}</td>
                      <td style={{ padding: '0.85rem 1rem' }}>
                        <span
                          style={{
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            color: user.status === 'Verified' ? '#10B981' : '#F59E0B'
                          }}
                        >
                          ● {user.status}
                        </span>
                      </td>
                      <td style={{ padding: '0.85rem 1rem' }}>
                        <button
                          type="button"
                          onClick={() => setSelectedUser(user)}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.3rem',
                            fontSize: '0.8125rem',
                            fontWeight: 600,
                            color: 'var(--accent-primary)',
                            padding: '0.3rem 0.6rem',
                            borderRadius: 'var(--radius-sm)',
                            backgroundColor: 'var(--accent-primary-subtle)',
                            cursor: 'pointer'
                          }}
                        >
                          <Eye size={13} />
                          <span>View Trips</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredUsers.length === 0 && (
                <div style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--text-muted)' }}>
                  <Search size={28} style={{ opacity: 0.35, marginBottom: '0.5rem' }} />
                  <p>No explorers found matching "{searchQuery}".</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 3: POPULAR DESTINATIONS RANKED */}
        {/* ========================================================================= */}
        {activeTab === 'destinations' && (
          <div className="card" style={{ padding: '2rem', backgroundColor: 'var(--bg-surface)' }}>
            <div style={{ marginBottom: '1.75rem' }}>
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', fontWeight: 600 }}>
                Destination Popularity & Economics
              </h3>
              <p className="text-sm text-secondary">
                Comprehensive rankings based on traveler additions, search volume, and daily expenditure index.
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {rankedCities.map((city, idx) => (
                <div
                  key={city.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '1rem',
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: 'var(--bg-secondary)',
                    gap: '1rem',
                    flexWrap: 'wrap'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', minWidth: '220px' }}>
                    <span
                      style={{
                        fontFamily: 'var(--font-serif)',
                        fontSize: '1.2rem',
                        fontWeight: 700,
                        color: idx < 3 ? 'var(--accent-primary)' : 'var(--text-muted)',
                        width: 24
                      }}
                    >
                      #{idx + 1}
                    </span>
                    <img
                      src={city.heroImage}
                      alt=""
                      style={{ width: 48, height: 48, borderRadius: 'var(--radius-sm)', objectFit: 'cover' }}
                    />
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{city.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                        {city.country} • {city.continent}
                      </div>
                    </div>
                  </div>

                  {/* Visual Bar Indicator */}
                  <div style={{ flex: 1, minWidth: '180px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '0.25rem' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>Popularity Index</span>
                      <span style={{ fontWeight: 700, color: 'var(--accent-primary)' }}>{city.popularity}%</span>
                    </div>
                    <div style={{ width: '100%', height: 8, backgroundColor: 'rgba(0,0,0,0.06)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                      <div
                        style={{
                          width: `${city.popularity}%`,
                          height: '100%',
                          backgroundColor: idx < 3 ? 'var(--accent-primary)' : 'var(--accent-ocean)',
                          borderRadius: 'var(--radius-full)'
                        }}
                      />
                    </div>
                  </div>

                  {/* Cost & Action */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                        {formatPrice(city.avgDailyCostUSD)}/day
                      </div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                        {city.costLevel.toUpperCase()}
                      </div>
                    </div>

                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => navigate(`/city/${city.id}`)}
                      icon={<ArrowUpRight size={14} />}
                      iconPosition="right"
                    >
                      Inspect
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 4: ACTIVITY METRICS */}
        {/* ========================================================================= */}
        {activeTab === 'activities' && (
          <div className="card" style={{ padding: '2rem', backgroundColor: 'var(--bg-surface)' }}>
            <div style={{ marginBottom: '1.75rem' }}>
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', fontWeight: 600 }}>
                Top Performing Activities
              </h3>
              <p className="text-sm text-secondary">
                Curated activities ranked by booking schedule frequency and traveler satisfaction ratings.
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1rem' }}>
              {rankedActivities.map((act, idx) => (
                <div
                  key={act.id}
                  style={{
                    padding: '1.25rem',
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: 'var(--bg-secondary)',
                    border: '1px solid var(--border-light)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between'
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                      <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-primary)', textTransform: 'uppercase' }}>
                        Rank #{idx + 1} • {act.category}
                      </span>
                      <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: '#10B981' }}>
                        ★ {act.satisfaction}%
                      </span>
                    </div>

                    <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.35rem', lineHeight: 1.3 }}>
                      {act.name}
                    </h4>

                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.75rem', lineHeight: 1.4 }}>
                      {act.description}
                    </p>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '0.75rem', borderTop: '1px solid var(--border-light)' }}>
                    <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                      <strong>{act.bookingsCount}</strong> scheduled additions
                    </div>
                    <div style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--accent-primary)' }}>
                      {act.costUSD !== undefined ? (act.costUSD === 0 ? 'Free' : formatPrice(act.costUSD)) : 'Price unavailable'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* USER DETAIL MODAL */}
        {/* ========================================================================= */}
        {selectedUser && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 2000,
              backgroundColor: 'rgba(17, 19, 23, 0.75)',
              backdropFilter: 'blur(6px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '1.5rem'
            }}
            onClick={() => setSelectedUser(null)}
          >
            <div
              className="card"
              style={{
                width: '100%',
                maxWidth: '560px',
                padding: '2rem',
                backgroundColor: 'var(--bg-surface)',
                borderRadius: 'var(--radius-lg)',
                boxShadow: 'var(--shadow-xl)',
                position: 'relative',
                animation: 'slideUp 0.2s ease-out'
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close Button */}
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                style={{
                  position: 'absolute',
                  top: '1.5rem',
                  right: '1.5rem',
                  backgroundColor: 'var(--bg-secondary)',
                  border: 'none',
                  borderRadius: 'var(--radius-full)',
                  width: 32,
                  height: 32,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
              >
                <X size={16} />
              </button>

              {/* User Profile Header */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                <img
                  src={selectedUser.avatarUrl}
                  alt=""
                  style={{ width: 56, height: 56, borderRadius: 'var(--radius-full)', objectFit: 'cover' }}
                />
                <div>
                  <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.3rem', fontWeight: 600 }}>
                    {selectedUser.name}
                  </h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    {selectedUser.email} • {selectedUser.country}
                  </p>
                  <span style={{ fontSize: '0.75rem', color: '#10B981', fontWeight: 600 }}>
                    Status: {selectedUser.status} (Joined {selectedUser.joinedDate})
                  </span>
                </div>
              </div>

              {/* User Itinerary History */}
              <div style={{ marginBottom: '1.5rem' }}>
                <h4 style={{ fontFamily: 'var(--font-display)', fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.75rem', color: 'var(--text-primary)' }}>
                  Active Itineraries ({selectedUser.tripsCount})
                </h4>

                {selectedUser.recentTrip ? (
                  <div
                    style={{
                      padding: '1rem',
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: 'var(--bg-secondary)',
                      border: '1px solid var(--border-light)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between'
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{selectedUser.recentTrip.title}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                        Dates: {selectedUser.recentTrip.dates}
                      </div>
                    </div>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => {
                        setSelectedUser(null);
                        navigate(`/trip/${selectedUser.recentTrip?.id}`);
                      }}
                    >
                      Inspect Itinerary
                    </Button>
                  </div>
                ) : (
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    No active trips scheduled yet.
                  </p>
                )}
              </div>

              <Button
                variant="secondary"
                style={{ width: '100%' }}
                onClick={() => setSelectedUser(null)}
              >
                Close Profile
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

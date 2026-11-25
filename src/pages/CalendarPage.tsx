import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  MapPin,
  Clock,
  ArrowRight,
  Plus,
  Compass,
  LayoutGrid
} from 'lucide-react';
import { useTrip } from '../context/TripContext';
import { useCurrency } from '../context/CurrencyContext';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import type { Trip, ItineraryDay } from '../types/trip';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// Distinct aesthetic colors for trips on the calendar
const TRIP_ACCENT_COLORS = [
  { bg: 'rgba(216, 86, 55, 0.12)', border: 'var(--accent-primary)', text: 'var(--accent-primary)' },
  { bg: 'rgba(32, 69, 105, 0.12)', border: 'var(--accent-ocean)', text: 'var(--accent-ocean)' },
  { bg: 'rgba(36, 90, 69, 0.12)', border: 'var(--accent-forest)', text: 'var(--accent-forest)' },
  { bg: 'rgba(198, 146, 60, 0.14)', border: 'var(--accent-gold)', text: 'var(--accent-gold)' }
];

export const CalendarPage: React.FC = () => {
  const navigate = useNavigate();
  const { trips } = useTrip();
  const { formatPrice } = useCurrency();

  // Find initial month based on current date or first trip's date
  const initialDate = useMemo(() => {
    if (trips.length > 0 && trips[0].startDate) {
      const [year, month] = trips[0].startDate.split('-').map(Number);
      if (year && month) {
        return new Date(year, month - 1, 1);
      }
    }
    return new Date();
  }, [trips]);

  const [currentDate, setCurrentDate] = useState<Date>(initialDate);
  const [selectedDayStr, setSelectedDayStr] = useState<string | null>(null);

  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth();

  // Month navigation
  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth + 1, 1));
  };

  const handleToday = () => {
    setCurrentDate(new Date());
    const today = new Date();
    const formatted = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    setSelectedDayStr(formatted);
  };

  // Helper to check if a date string falls within a trip range
  const isDateInTrip = (dateStr: string, trip: Trip) => {
    return dateStr >= trip.startDate && dateStr <= trip.endDate;
  };

  // Assign a color theme per trip ID
  const getTripColor = (tripId: string) => {
    let hash = 0;
    for (let i = 0; i < tripId.length; i++) {
      hash = (hash + tripId.charCodeAt(i)) % TRIP_ACCENT_COLORS.length;
    }
    return TRIP_ACCENT_COLORS[hash];
  };

  // Trips that overlap with the current month
  const currentMonthTrips = useMemo(() => {
    const monthStartStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-01`;
    const lastDayOfMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const monthEndStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(lastDayOfMonth).padStart(2, '0')}`;

    return trips.filter((t) => t.startDate <= monthEndStr && t.endDate >= monthStartStr);
  }, [trips, currentYear, currentMonth]);

  // Generate calendar grid cells (42 cells: 6 rows of 7 days)
  const calendarCells = useMemo(() => {
    const firstDayOfWeek = new Date(currentYear, currentMonth, 1).getDay();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(currentYear, currentMonth, 0).getDate();

    const cells: {
      dateStr: string;
      dayNum: number;
      isCurrentMonth: boolean;
      isToday: boolean;
      activeTrips: Trip[];
      itineraryDays: { trip: Trip; day: ItineraryDay }[];
    }[] = [];

    const todayStr = new Date().toISOString().split('T')[0];

    // Previous month filler days
    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
      const dayNum = daysInPrevMonth - i;
      const prevDate = new Date(currentYear, currentMonth - 1, dayNum);
      const y = prevDate.getFullYear();
      const m = String(prevDate.getMonth() + 1).padStart(2, '0');
      const d = String(dayNum).padStart(2, '0');
      const dateStr = `${y}-${m}-${d}`;

      const activeTrips = trips.filter((t) => isDateInTrip(dateStr, t));
      const itinDays: { trip: Trip; day: ItineraryDay }[] = [];
      trips.forEach((t) => {
        const found = t.itineraryDays?.find((d) => d.date === dateStr);
        if (found) itinDays.push({ trip: t, day: found });
      });

      cells.push({
        dateStr,
        dayNum,
        isCurrentMonth: false,
        isToday: dateStr === todayStr,
        activeTrips,
        itineraryDays: itinDays
      });
    }

    // Current month days
    for (let dayNum = 1; dayNum <= daysInMonth; dayNum++) {
      const y = currentYear;
      const m = String(currentMonth + 1).padStart(2, '0');
      const d = String(dayNum).padStart(2, '0');
      const dateStr = `${y}-${m}-${d}`;

      const activeTrips = trips.filter((t) => isDateInTrip(dateStr, t));
      const itinDays: { trip: Trip; day: ItineraryDay }[] = [];
      trips.forEach((t) => {
        const found = t.itineraryDays?.find((d) => d.date === dateStr);
        if (found) itinDays.push({ trip: t, day: found });
      });

      cells.push({
        dateStr,
        dayNum,
        isCurrentMonth: true,
        isToday: dateStr === todayStr,
        activeTrips,
        itineraryDays: itinDays
      });
    }

    // Next month filler days to complete 42 cells (or multiple of 7)
    const totalRemaining = (7 - (cells.length % 7)) % 7;
    for (let dayNum = 1; dayNum <= (totalRemaining === 0 && cells.length < 35 ? 7 : totalRemaining); dayNum++) {
      const nextDate = new Date(currentYear, currentMonth + 1, dayNum);
      const y = nextDate.getFullYear();
      const m = String(nextDate.getMonth() + 1).padStart(2, '0');
      const d = String(dayNum).padStart(2, '0');
      const dateStr = `${y}-${m}-${d}`;

      const activeTrips = trips.filter((t) => isDateInTrip(dateStr, t));
      const itinDays: { trip: Trip; day: ItineraryDay }[] = [];
      trips.forEach((t) => {
        const found = t.itineraryDays?.find((d) => d.date === dateStr);
        if (found) itinDays.push({ trip: t, day: found });
      });

      cells.push({
        dateStr,
        dayNum,
        isCurrentMonth: false,
        isToday: dateStr === todayStr,
        activeTrips,
        itineraryDays: itinDays
      });
    }

    return cells;
  }, [currentYear, currentMonth, trips]);

  // Selected day details
  const selectedDayData = useMemo(() => {
    if (!selectedDayStr) return null;
    return calendarCells.find((c) => c.dateStr === selectedDayStr) || null;
  }, [selectedDayStr, calendarCells]);

  return (
    <div style={{ padding: '3rem 0 6rem 0', minHeight: '85vh' }}>
      <div className="container">
        {/* Header with View Toggle */}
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
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.4rem' }}>
              <span className="eyebrow">Itinerary Schedule</span>
              <span style={{ color: 'var(--text-muted)' }}>•</span>
              <span style={{ fontSize: '0.75rem', color: 'var(--accent-primary)', fontWeight: 600 }}>
                {trips.length} Journey{trips.length === 1 ? '' : 's'} Planned
              </span>
            </div>
            <h1 className="editorial-title-page">Travel Calendar</h1>
            <p className="lead-text" style={{ maxWidth: '640px', marginTop: '0.35rem' }}>
              Visualize your upcoming journeys, track multi-city dates, and view scheduled daily activities month by month.
            </p>
          </div>

          {/* Controls: Grid View Toggle & New Trip */}
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <div
              style={{
                display: 'inline-flex',
                backgroundColor: 'var(--bg-secondary)',
                borderRadius: 'var(--radius-full)',
                padding: '0.25rem',
                border: '1px solid var(--border-light)'
              }}
            >
              <button
                type="button"
                onClick={() => navigate('/trips')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.45rem 0.9rem',
                  borderRadius: 'var(--radius-full)',
                  fontSize: '0.8125rem',
                  fontWeight: 600,
                  fontFamily: 'var(--font-display)',
                  color: 'var(--text-secondary)',
                  cursor: 'pointer'
                }}
              >
                <LayoutGrid size={15} />
                <span>Grid View</span>
              </button>
              <button
                type="button"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.45rem 0.9rem',
                  borderRadius: 'var(--radius-full)',
                  fontSize: '0.8125rem',
                  fontWeight: 700,
                  fontFamily: 'var(--font-display)',
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--accent-primary)',
                  boxShadow: 'var(--shadow-xs)',
                  cursor: 'default'
                }}
              >
                <CalendarIcon size={15} />
                <span>Calendar View</span>
              </button>
            </div>

            <Button
              variant="primary"
              icon={<Plus size={16} />}
              onClick={() => navigate('/trips?action=create')}
            >
              Plan a Journey
            </Button>
          </div>
        </div>

        {/* Calendar Navigation Bar */}
        <div
          className="card"
          style={{
            padding: '1.25rem 1.5rem',
            marginBottom: '1.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem',
            backgroundColor: 'var(--bg-surface)'
          }}
        >
          {/* Month / Year Title */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--accent-primary-subtle)',
                color: 'var(--accent-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <CalendarIcon size={22} />
            </div>
            <div>
              <h2
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '1.6rem',
                  fontWeight: 600,
                  color: 'var(--text-primary)',
                  lineHeight: 1.1
                }}
              >
                {MONTH_NAMES[currentMonth]} {currentYear}
              </h2>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                {currentMonthTrips.length === 0
                  ? 'No journeys scheduled this month'
                  : `${currentMonthTrips.length} active itinerary in this timeframe`}
              </span>
            </div>
          </div>

          {/* Month Stepper & Today Action */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Button variant="secondary" size="sm" onClick={handleToday}>
              Current Month
            </Button>
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label="Previous Month"
              style={{
                width: 36,
                height: 36,
                borderRadius: 'var(--radius-full)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: 'var(--bg-secondary)',
                border: '1px solid var(--border-light)',
                cursor: 'pointer',
                color: 'var(--text-primary)'
              }}
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              onClick={handleNextMonth}
              aria-label="Next Month"
              style={{
                width: 36,
                height: 36,
                borderRadius: 'var(--radius-full)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: 'var(--bg-secondary)',
                border: '1px solid var(--border-light)',
                cursor: 'pointer',
                color: 'var(--text-primary)'
              }}
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        {/* Main Grid: Calendar on Left, Selected Day Inspector on Right */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1fr) 340px',
            gap: '1.5rem',
            alignItems: 'start'
          }}
          className="calendar-layout-container"
        >
          {/* Calendar Grid Section */}
          <div
            className="card"
            style={{
              overflow: 'hidden',
              backgroundColor: 'var(--bg-surface)'
            }}
          >
            {/* Days of the Week Header */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(7, 1fr)',
                borderBottom: '1px solid var(--border-light)',
                backgroundColor: 'var(--bg-secondary)'
              }}
            >
              {DAY_NAMES.map((day, idx) => (
                <div
                  key={day}
                  style={{
                    padding: '0.75rem 0.5rem',
                    textAlign: 'center',
                    fontFamily: 'var(--font-display)',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    color: idx === 0 || idx === 6 ? 'var(--accent-primary)' : 'var(--text-secondary)'
                  }}
                >
                  {day}
                </div>
              ))}
            </div>

            {/* 7-Column Day Cells Grid */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(7, 1fr)',
                backgroundColor: 'var(--border-light)',
                gap: '1px'
              }}
            >
              {calendarCells.map((cell) => {
                const isSelected = selectedDayStr === cell.dateStr;

                return (
                  <div
                    key={cell.dateStr}
                    onClick={() => setSelectedDayStr(cell.dateStr)}
                    style={{
                      minHeight: '105px',
                      backgroundColor: isSelected
                        ? 'var(--accent-primary-subtle)'
                        : cell.isCurrentMonth
                        ? '#FFFFFF'
                        : 'var(--bg-primary)',
                      padding: '0.5rem 0.4rem',
                      cursor: 'pointer',
                      transition: 'background-color var(--transition-fast)',
                      position: 'relative',
                      display: 'flex',
                      flexDirection: 'column',
                      outline: isSelected ? '2px solid var(--accent-primary)' : 'none',
                      zIndex: isSelected ? 2 : 1
                    }}
                  >
                    {/* Day Number Header */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginBottom: '0.35rem'
                      }}
                    >
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: cell.isToday ? 24 : 'auto',
                          height: cell.isToday ? 24 : 'auto',
                          borderRadius: 'var(--radius-full)',
                          backgroundColor: cell.isToday ? 'var(--accent-primary)' : 'transparent',
                          color: cell.isToday
                            ? '#FFFFFF'
                            : cell.isCurrentMonth
                            ? 'var(--text-primary)'
                            : 'var(--text-muted)',
                          fontFamily: 'var(--font-display)',
                          fontSize: '0.8125rem',
                          fontWeight: cell.isToday || isSelected ? 700 : 500
                        }}
                      >
                        {cell.dayNum}
                      </span>

                      {/* Small Indicator if activities scheduled */}
                      {cell.itineraryDays.length > 0 && (
                        <span
                          style={{
                            width: 6,
                            height: 6,
                            borderRadius: 'var(--radius-full)',
                            backgroundColor: 'var(--accent-gold)'
                          }}
                          title={`${cell.itineraryDays[0].day.activities.length} activity items`}
                        />
                      )}
                    </div>

                    {/* Trip Badges / Span Bars in Cell */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', flex: 1 }}>
                      {cell.activeTrips.slice(0, 2).map((t) => {
                        const color = getTripColor(t.id);
                        const isStart = cell.dateStr === t.startDate;

                        return (
                          <div
                            key={t.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedDayStr(cell.dateStr);
                            }}
                            style={{
                              backgroundColor: color.bg,
                              borderLeft: isStart ? `3px solid ${color.border}` : `1px solid ${color.border}`,
                              borderRadius: 'var(--radius-xs)',
                              padding: '2px 4px',
                              fontSize: '0.6875rem',
                              fontFamily: 'var(--font-display)',
                              fontWeight: 600,
                              color: color.text,
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              lineHeight: 1.2
                            }}
                            title={`${t.title} (${t.startDate} → ${t.endDate})`}
                          >
                            {isStart && '🛫 '}
                            {t.title}
                          </div>
                        );
                      })}

                      {cell.activeTrips.length > 2 && (
                        <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                          +{cell.activeTrips.length - 2} more
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Inspector Drawer / Day View */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {/* Selected Date Inspector Card */}
            <div
              className="card"
              style={{
                padding: '1.5rem',
                backgroundColor: 'var(--bg-surface)'
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingBottom: '0.75rem',
                  borderBottom: '1px solid var(--border-light)',
                  marginBottom: '1rem'
                }}
              >
                <div>
                  <span className="eyebrow" style={{ fontSize: '0.7rem' }}>
                    Selected Date
                  </span>
                  <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.2rem', fontWeight: 600 }}>
                    {selectedDayStr
                      ? new Date(`${selectedDayStr}T12:00:00`).toLocaleDateString('en-US', {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric'
                        })
                      : 'Select a day on calendar'}
                  </div>
                </div>
              </div>

              {/* Inspecting Trips for this date */}
              {selectedDayData && selectedDayData.activeTrips.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {selectedDayData.activeTrips.map((trip) => {
                    const color = getTripColor(trip.id);
                    const matchingDay = trip.itineraryDays?.find((d) => d.date === selectedDayStr);

                    return (
                      <div
                        key={trip.id}
                        style={{
                          backgroundColor: 'var(--bg-secondary)',
                          borderRadius: 'var(--radius-md)',
                          padding: '1rem',
                          border: `1px solid ${color.border}`
                        }}
                      >
                        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', marginBottom: '0.65rem' }}>
                          <img
                            src={trip.coverImage}
                            alt=""
                            style={{
                              width: 44,
                              height: 44,
                              borderRadius: 'var(--radius-sm)',
                              objectFit: 'cover',
                              flexShrink: 0
                            }}
                          />
                          <div style={{ minWidth: 0, flex: 1 }}>
                            <h4
                              style={{
                                fontSize: '0.925rem',
                                fontWeight: 700,
                                fontFamily: 'var(--font-serif)',
                                lineHeight: 1.25,
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis'
                              }}
                            >
                              {trip.title}
                            </h4>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                              {trip.startDate} → {trip.endDate}
                            </span>
                          </div>
                        </div>

                        {/* City on this day */}
                        {matchingDay && (
                          <div style={{ marginBottom: '0.75rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'var(--accent-primary)', fontSize: '0.8125rem', fontWeight: 600 }}>
                              <MapPin size={13} />
                              <span>Day {matchingDay.dayNumber}: {matchingDay.cityName}</span>
                            </div>

                            {/* Scheduled Activities */}
                            {matchingDay.activities.length > 0 ? (
                              <div style={{ marginTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                                {matchingDay.activities.map((act) => (
                                  <div
                                    key={act.id}
                                    style={{
                                      backgroundColor: '#FFFFFF',
                                      padding: '0.5rem 0.65rem',
                                      borderRadius: 'var(--radius-sm)',
                                      fontSize: '0.785rem',
                                      border: '1px solid var(--border-light)',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'space-between',
                                      gap: '0.5rem'
                                    }}
                                  >
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', minWidth: 0 }}>
                                      <Clock size={12} color="var(--text-muted)" style={{ flexShrink: 0 }} />
                                      <span style={{ fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                        {act.name}
                                      </span>
                                    </div>
                                    <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--accent-primary)', flexShrink: 0 }}>
                                      {formatPrice(act.costUSD)}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <span style={{ display: 'block', marginTop: '0.35rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                Free day / No scheduled activities
                              </span>
                            )}
                          </div>
                        )}

                        <Button
                          variant="primary"
                          size="sm"
                          icon={<ArrowRight size={14} />}
                          iconPosition="right"
                          style={{ width: '100%', marginTop: '0.25rem' }}
                          onClick={() => navigate(`/trip/${trip.id}`)}
                        >
                          Open Full Itinerary
                        </Button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '1.5rem 0', color: 'var(--text-muted)' }}>
                  <Compass size={28} style={{ opacity: 0.35, marginBottom: '0.5rem' }} />
                  <p style={{ fontSize: '0.85rem' }}>
                    {selectedDayStr
                      ? 'No trips scheduled on this day.'
                      : 'Click any calendar date to inspect itinerary items.'}
                  </p>
                </div>
              )}
            </div>

            {/* Current Month Trips Preview Card */}
            <div
              className="card"
              style={{
                padding: '1.5rem',
                backgroundColor: 'var(--bg-surface)'
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '1rem'
                }}
              >
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.1rem', fontWeight: 600 }}>
                  {MONTH_NAMES[currentMonth]} Itineraries
                </h3>
                <Badge variant="neutral">{currentMonthTrips.length}</Badge>
              </div>

              {currentMonthTrips.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {currentMonthTrips.map((t) => (
                    <div
                      key={t.id}
                      onClick={() => navigate(`/trip/${t.id}`)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem',
                        padding: '0.65rem',
                        borderRadius: 'var(--radius-md)',
                        backgroundColor: 'var(--bg-secondary)',
                        cursor: 'pointer',
                        transition: 'transform var(--transition-fast)'
                      }}
                    >
                      <img
                        src={t.coverImage}
                        alt=""
                        style={{
                          width: 42,
                          height: 42,
                          borderRadius: 'var(--radius-sm)',
                          objectFit: 'cover'
                        }}
                      />
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div
                          style={{
                            fontSize: '0.85rem',
                            fontWeight: 600,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          {t.title}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                          {t.cities.map((c) => c.cityName).join(' → ')}
                        </div>
                      </div>
                      <ArrowRight size={14} color="var(--text-muted)" />
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '1rem 0', color: 'var(--text-secondary)' }}>
                  <p style={{ fontSize: '0.85rem', marginBottom: '0.75rem' }}>
                    Looking ahead? Start planning your next journey for {MONTH_NAMES[currentMonth]}.
                  </p>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => navigate('/trips?action=create')}
                  >
                    Create Itinerary
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .calendar-layout-container {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};

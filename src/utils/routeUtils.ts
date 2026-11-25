import type { TripCity, ItineraryDay } from '../types';

/**
 * Formats a Date object to YYYY-MM-DD string without timezone drift
 */
export function formatDateISO(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Parses YYYY-MM-DD string to local Date object (setting midnight)
 */
export function parseDateISO(str: string): Date {
  if (!str) return new Date();
  const parts = str.split('-').map(Number);
  if (parts.length < 3 || isNaN(parts[0]) || isNaN(parts[1]) || isNaN(parts[2])) {
    return new Date();
  }
  return new Date(parts[0], parts[1] - 1, parts[2], 0, 0, 0, 0);
}

/**
 * Adds N days to a Date object and returns a new Date
 */
export function addDays(d: Date, days: number): Date {
  const res = new Date(d);
  res.setDate(res.getDate() + days);
  return res;
}

/**
 * Calculates the stay duration in days for a TripCity.
 * Inclusive count of calendar days (minimum 1).
 */
export function getCityStayDurationDays(city: TripCity, itineraryDays?: ItineraryDay[]): number {
  if (city.arrivalDate && city.departureDate) {
    const start = parseDateISO(city.arrivalDate);
    const end = parseDateISO(city.departureDate);
    if (!isNaN(start.getTime()) && !isNaN(end.getTime()) && end >= start) {
      const diffDays = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
      return Math.max(1, diffDays);
    }
  }
  if (itineraryDays && itineraryDays.length > 0) {
    const count = itineraryDays.filter((d) => d.cityId === city.cityId).length;
    if (count > 0) return count;
  }
  return 3; // Default 3 days stay
}

/**
 * Core Synchronization Function:
 * Given a list of cities in their new desired order, the base trip startDate,
 * and existing itineraryDays (to preserve activities and day notes),
 * synchronizes:
 * 1. Each TripCity arrivalDate, departureDate, order
 * 2. Each ItineraryDay dayNumber, date, cityId, cityName, activities, notes
 * 3. Trip startDate and endDate
 *
 * Guarantees:
 * - Dates are ALWAYS strictly chronological and contiguous.
 * - No overlaps or backwards dates.
 * - Preserves each city's stay duration.
 * - Preserves activities and notes associated with each city.
 */
export function synchronizeTripRoute(
  cities: TripCity[],
  baseStartDate: string,
  existingDays: ItineraryDay[] = [],
  tripId: string = 'trip'
): {
  cities: TripCity[];
  itineraryDays: ItineraryDay[];
  startDate: string;
  endDate: string;
} {
  if (!cities || cities.length === 0) {
    return {
      cities: [],
      itineraryDays: [],
      startDate: baseStartDate,
      endDate: baseStartDate
    };
  }

  // Group existing days by cityId to preserve scheduled activities and notes for each city
  const cityDaysMap = new Map<string, ItineraryDay[]>();
  for (const day of existingDays) {
    if (!cityDaysMap.has(day.cityId)) {
      cityDaysMap.set(day.cityId, []);
    }
    cityDaysMap.get(day.cityId)!.push(day);
  }

  let currentDateCursor = parseDateISO(baseStartDate);
  const updatedCities: TripCity[] = [];
  const updatedDays: ItineraryDay[] = [];

  for (let cIdx = 0; cIdx < cities.length; cIdx++) {
    const city = cities[cIdx];
    const durationDays = getCityStayDurationDays(city, existingDays);

    const cityArrivalStr = formatDateISO(currentDateCursor);
    const cityDepartureDateObj = addDays(currentDateCursor, durationDays - 1);
    const cityDepartureStr = formatDateISO(cityDepartureDateObj);

    updatedCities.push({
      ...city,
      arrivalDate: cityArrivalStr,
      departureDate: cityDepartureStr,
      order: cIdx + 1
    });

    // Get existing days pool for this city
    const existingCityPool = cityDaysMap.get(city.cityId) || [];

    // Create days for this city's duration
    for (let d = 0; d < durationDays; d++) {
      const dayDateObj = addDays(currentDateCursor, d);
      const dayDateStr = formatDateISO(dayDateObj);
      const dayNumber = updatedDays.length + 1;

      // Preserve existing day activities/notes if available
      const existingDay = existingCityPool[d];

      updatedDays.push({
        id: existingDay?.id || `day-${tripId}-${dayNumber}-${Date.now()}`,
        dayNumber,
        date: dayDateStr,
        cityId: city.cityId,
        cityName: city.cityName,
        activities: existingDay?.activities ? [...existingDay.activities] : [],
        notes: existingDay?.notes || ''
      });
    }

    // Advance cursor to next day after this city's departure
    currentDateCursor = addDays(cityDepartureDateObj, 1);
  }

  const finalStartDate = updatedDays.length > 0 ? updatedDays[0].date : baseStartDate;
  const finalEndDate = updatedDays.length > 0 ? updatedDays[updatedDays.length - 1].date : baseStartDate;

  return {
    cities: updatedCities,
    itineraryDays: updatedDays,
    startDate: finalStartDate,
    endDate: finalEndDate
  };
}

import type { ActivityCategory } from './activity';

export interface TripCity {
  id: string;
  cityId: string;
  cityName: string;
  country: string;
  image: string;
  arrivalDate: string;   // YYYY-MM-DD
  departureDate: string; // YYYY-MM-DD
  order: number;
}

export interface ItineraryActivity {
  id: string;
  activityId?: string;
  name: string;
  category: ActivityCategory;
  time: string;        // e.g. "09:00", "14:30"
  durationHours: number;
  costUSD: number;
  notes?: string;
  isCustom?: boolean;
}

export interface ItineraryDay {
  id: string;
  dayNumber: number;
  date: string;        // YYYY-MM-DD
  cityId: string;
  cityName: string;
  activities: ItineraryActivity[];
  notes?: string;
}

export interface TripCustomCosts {
  accommodationPerNightUSD: number;
  foodPerDayUSD: number;
  transportUSD: number;
  otherUSD: number;
}

export type SupportedCurrency = 'USD' | 'EUR' | 'INR' | 'GBP';

export interface Trip {
  id: string;
  userId?: string;
  title: string;
  description: string;
  coverImage: string;
  startDate: string;   // YYYY-MM-DD
  endDate: string;     // YYYY-MM-DD
  travelersCount: number;
  currency: SupportedCurrency;
  cities: TripCity[];
  itineraryDays: ItineraryDay[];
  customCosts: TripCustomCosts;
  isPublic: boolean;
  shareCode: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTripDTO {
  title: string;
  description?: string;
  startDate: string;
  endDate: string;
  travelersCount?: number;
  currency?: SupportedCurrency;
  initialCityId?: string;
  coverImage?: string;
}

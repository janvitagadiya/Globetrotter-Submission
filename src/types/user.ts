import type { SupportedCurrency } from './trip';

export interface UserProfile {
  id: string;
  name: string;
  firstName?: string;
  lastName?: string;
  email: string;
  avatarUrl?: string;
  city?: string;
  homeCountry: string;
  preferredCurrency?: SupportedCurrency;
  phoneNumber?: string;
  bio?: string;
}

export interface SavedDestinationItem {
  id: string;
  cityId: string;
  savedAt: string;
}


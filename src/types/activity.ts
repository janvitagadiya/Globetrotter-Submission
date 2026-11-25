import type { ImageAttribution } from './image';

export type ActivityCategory =
  | 'sightseeing'
  | 'culture'
  | 'food'
  | 'adventure'
  | 'nature'
  | 'shopping'
  | 'entertainment';

export interface Activity {
  id: string;
  cityId: string;
  name: string;
  category: ActivityCategory;
  description: string;
  image: string;
  durationHours?: number;
  costUSD?: number;
  rating?: number; // 1.0 - 5.0
  locationName: string;
  tags: string[];
  imageAttribution?: ImageAttribution;
}

export interface ActivityFilterOptions {
  cityId?: string;
  category?: ActivityCategory | 'all';
  maxCostUSD?: number;
  searchQuery?: string;
}

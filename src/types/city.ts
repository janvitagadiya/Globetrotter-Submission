import type { ImageAttribution } from './image';

export type CostLevel = 'budget' | 'moderate' | 'luxury';
export type Continent = 'Europe' | 'Asia' | 'Americas' | 'Africa' | 'Oceania';

export interface City {
  id: string;
  name: string;
  country: string;
  continent: Continent;
  heroImage: string;
  galleryImages: string[];
  tagline: string;
  description: string;
  costLevel: CostLevel;
  costIndex: number; // 1 = $, 2 = $$, 3 = $$$
  avgDailyCostUSD: number;
  popularity: number; // 1 - 100
  recommendedDurationDays: number;
  bestTimeToVisit: string;
  highlights: string[];
  featured?: boolean;
  lat?: number;
  lon?: number;
  imageAttribution?: ImageAttribution;
  galleryAttributions?: ImageAttribution[];
}

export interface CityFilterOptions {
  searchQuery?: string;
  continent?: Continent | 'all';
  costLevel?: CostLevel | 'all';
  sortBy?: 'popularity' | 'costAsc' | 'costDesc' | 'name';
}

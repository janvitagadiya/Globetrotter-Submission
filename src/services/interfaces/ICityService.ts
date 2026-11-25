import type { City, CityFilterOptions } from '../../types/city';

export interface ICityService {
  getCities(filters?: CityFilterOptions): Promise<City[]>;
  getCityById(id: string): Promise<City | null>;
  getFeaturedCities(): Promise<City[]>;
  searchCities(query: string): Promise<City[]>;
}

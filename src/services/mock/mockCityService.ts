import type { ICityService } from '../interfaces/ICityService';
import type { City, CityFilterOptions } from '../../types/city';
import { CITIES_DATA } from '../../data/citiesData';

export class MockCityService implements ICityService {
  async getCities(filters?: CityFilterOptions): Promise<City[]> {
    await new Promise((resolve) => setTimeout(resolve, 60));

    let results = [...CITIES_DATA];

    if (!filters) return results;

    if (filters.searchQuery && filters.searchQuery.trim()) {
      const q = filters.searchQuery.toLowerCase().trim();
      results = results.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.country.toLowerCase().includes(q) ||
          c.highlights.some((h) => h.toLowerCase().includes(q))
      );
    }

    if (filters.continent && filters.continent !== 'all') {
      results = results.filter((c) => c.continent === filters.continent);
    }

    if (filters.costLevel && filters.costLevel !== 'all') {
      results = results.filter((c) => c.costLevel === filters.costLevel);
    }

    if (filters.sortBy) {
      if (filters.sortBy === 'popularity') {
        results.sort((a, b) => b.popularity - a.popularity);
      } else if (filters.sortBy === 'costAsc') {
        results.sort((a, b) => a.avgDailyCostUSD - b.avgDailyCostUSD);
      } else if (filters.sortBy === 'costDesc') {
        results.sort((a, b) => b.avgDailyCostUSD - a.avgDailyCostUSD);
      } else if (filters.sortBy === 'name') {
        results.sort((a, b) => a.name.localeCompare(b.name));
      }
    }

    return results;
  }

  async getCityById(id: string): Promise<City | null> {
    await new Promise((resolve) => setTimeout(resolve, 40));
    const city = CITIES_DATA.find((c) => c.id === id);
    return city || null;
  }

  async getFeaturedCities(): Promise<City[]> {
    await new Promise((resolve) => setTimeout(resolve, 40));
    return CITIES_DATA.filter((c) => c.featured);
  }

  async searchCities(query: string): Promise<City[]> {
    return this.getCities({ searchQuery: query });
  }
}

import type { ICityService } from './interfaces/ICityService';
import type { City, CityFilterOptions } from '../types/city';
import { CITIES_DATA } from '../data/citiesData';
import { geoapifyService } from './geoapify/geoapifyService';
import { geographyService } from './geography/geographyService';
import { imageService } from './image/imageService';

export class CityService implements ICityService {
  async getCities(filters?: CityFilterOptions): Promise<City[]> {
    let results: City[] = [];

    // 1. If a search query is provided, use the local geo dataset as primary source
    if (filters?.searchQuery && filters.searchQuery.trim()) {
      const query = filters.searchQuery.trim();
      const normalizedQuery = query.toLowerCase();

      // 1a. Always check curated CITIES_DATA first (rich hero photos + editorial content)
      const curatedMatches = CITIES_DATA.filter(
        (c) =>
          c.name.toLowerCase().includes(normalizedQuery) ||
          c.country.toLowerCase().includes(normalizedQuery) ||
          c.highlights.some((h) => h.toLowerCase().includes(normalizedQuery))
      );

      // 1b. Search the local 170 K+ entry geo dataset prioritized by Detourmap tourism relevance
      const geoResults = await geographyService.searchDestinations(query);
      console.log('SEARCH QUERY:', query);
      console.log('GEO RESULTS:', geoResults.length, geoResults);

      if (geoResults.length > 0 || curatedMatches.length > 0) {
        // Merge: curated entries first, then unique geo results
        const curatedIds = new Set(curatedMatches.map((c) => c.id.toLowerCase()));
        const curatedNames = new Set(curatedMatches.map((c) => c.name.toLowerCase()));

        const uniqueGeoResults = geoResults.filter(
          (g) => !curatedIds.has(g.id.toLowerCase()) && !curatedNames.has(g.name.toLowerCase())
        );

        results = [...curatedMatches, ...uniqueGeoResults];
      } else {
        // 1c. Neither source returned results -> fall back to Geoapify live API
        results = await geoapifyService.searchCities(query);
      }
    } else {
      // No search query — Explore recommendations
      // Excludes irrelevant localities, villages, and administrative units.
      // Prioritizes well-known cities, tourist destinations, islands, and popular regions.
      const recommended = await geographyService.getRecommendedDestinations({
        continent: filters?.continent,
        costLevel: filters?.costLevel,
        limit: 60
      });

      const curatedIds = new Set(CITIES_DATA.map((c) => c.id.toLowerCase()));
      const curatedNames = new Set(CITIES_DATA.map((c) => c.name.toLowerCase()));

      const uniqueRecommended = recommended.filter(
        (r) => !curatedIds.has(r.id.toLowerCase()) && !curatedNames.has(r.name.toLowerCase())
      );

      results = [...CITIES_DATA, ...uniqueRecommended];
    }

    if (!filters) return results;

    // 2. Filter by Continent
    if (filters.continent && filters.continent !== 'all') {
      results = results.filter((c) => c.continent === filters.continent);
    }

    // 3. Filter by Cost Level
    if (filters.costLevel && filters.costLevel !== 'all') {
      results = results.filter((c) => c.costLevel === filters.costLevel);
    }

    // 4. Sort results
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

    const enrichedResults = await Promise.all(
      results.map((city) => imageService.enrichCity(city))
    );

    return enrichedResults;
  }

  async getCityById(id: string): Promise<City | null> {
    if (!id) return null;

    let city: City | null = null;

    // 1. Curated data has the richest information — check first
    const curated = CITIES_DATA.find((c) => c.id.toLowerCase() === id.toLowerCase());
    if (curated) {
      city = curated;
    } else {
      // 2. City built by geography service during previous search or recommendation
      const geocached = geographyService.getCachedCity(id);
      if (geocached) {
        city = geocached;
      } else {
        // 3. Search via geography service
        const cleanName = id.replace(/-/g, ' ');
        const geoResults = await geographyService.searchDestinations(cleanName);
        if (geoResults.length > 0) {
          city = geoResults[0];
        } else {
          // 4. Geoapify live API as final fallback
          city = await geoapifyService.getCityById(id);
        }
      }
    }

    if (!city) return null;

    // Enrich with authentic Unsplash / Wikimedia photography & attribution
    const enriched = await imageService.enrichCity(city);
    return enriched;
  }

  async getFeaturedCities(): Promise<City[]> {
    return CITIES_DATA.filter((c) => c.featured);
  }

  async searchCities(query: string): Promise<City[]> {
    return this.getCities({ searchQuery: query });
  }
}

export const cityService = new CityService();

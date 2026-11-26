/**
 * GeographyService — Curated destination search & tourism recommendations
 *
 * Capabilities:
 *  1. Powered by curated, verified destination data in CITIES_DATA.
 *  2. Search and autocomplete across city names, countries, continents, and landmark attractions.
 *  3. Accurate city lookups, coordinates, and rich editorial metadata from curated data.
 *  4. Fast, local-first search without runtime network dependencies on missing geography files.
 *  5. Full compatibility with Explore browsing, City Details, and Trip Itineraries.
 */

import type { City, Continent, CostLevel } from '../../types/city';
import { CITIES_DATA } from '../../data/citiesData';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface GeoSearchEntry {
  name: string;
  normName: string; // pre-normalized without accents for fast searching
  state?: string;
  country: string;
  countryCode: string; // iso2
  continent: Continent;
  type: 'country' | 'state' | 'city' | 'attraction';
  lat: number;
  lon: number;
  isCapital: boolean;
  isAdminSubdivision: boolean;
  isRecommended: boolean;
  popularity: number;
  attractions: string[];
  description?: string;
  cityId?: string;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function normalizeText(text: string): string {
  return (text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

const COUNTRY_CODE_MAP: Record<string, string> = {
  France: 'FR',
  Japan: 'JP',
  Italy: 'IT',
  'United States': 'US',
  Indonesia: 'ID',
  'South Africa': 'ZA',
  Spain: 'ES',
  Netherlands: 'NL',
  Canada: 'CA'
};

const CAPITAL_CITY_IDS = new Set(['paris', 'tokyo', 'rome', 'amsterdam']);

function generateCitySlug(name: string, country: string): string {
  const clean = (s: string) =>
    (s || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  let n = clean(name);
  if (n === 'new-york-city') n = 'new-york';
  return `${n}-${clean(country)}`;
}

// ---------------------------------------------------------------------------
// GeographyService
// ---------------------------------------------------------------------------

class GeographyService {
  private index: GeoSearchEntry[] = [];
  private recommendedDestinations: GeoSearchEntry[] = [];
  private cityCache = new Map<string, City>();
  private loaded = false;

  constructor() {
    this._buildIndexFromCurated();
  }

  async load(): Promise<void> {
    if (!this.loaded) {
      this._buildIndexFromCurated();
    }
    return Promise.resolve();
  }

  private _buildIndexFromCurated(): void {
    const entries: GeoSearchEntry[] = [];
    const recommended: GeoSearchEntry[] = [];
    const countrySeen = new Set<string>();

    // Pre-populate cityCache with all curated cities by id, lowercase id, name, and slug
    for (const city of CITIES_DATA) {
      this.cityCache.set(city.id, city);
      this.cityCache.set(city.id.toLowerCase(), city);
      this.cityCache.set(city.name.toLowerCase(), city);
      this.cityCache.set(generateCitySlug(city.name, city.country), city);

      const countryCode = COUNTRY_CODE_MAP[city.country] || 'XX';
      const isCapital = CAPITAL_CITY_IDS.has(city.id.toLowerCase());
      const lat = city.lat ?? 0;
      const lon = city.lon ?? 0;

      // 1. City entry
      const cityEntry: GeoSearchEntry = {
        name: city.name,
        normName: normalizeText(city.name),
        country: city.country,
        countryCode,
        continent: city.continent,
        type: 'city',
        lat,
        lon,
        isCapital,
        isAdminSubdivision: false,
        isRecommended: true,
        popularity: city.popularity,
        attractions: [...city.highlights],
        description: city.description,
        cityId: city.id
      };
      entries.push(cityEntry);
      recommended.push(cityEntry);

      // 2. Country entry (e.g., France, Japan, Italy)
      const normCountry = normalizeText(city.country);
      if (!countrySeen.has(normCountry)) {
        countrySeen.add(normCountry);
        const countryEntry: GeoSearchEntry = {
          name: city.country,
          normName: normCountry,
          country: city.country,
          countryCode,
          continent: city.continent,
          type: 'country',
          lat,
          lon,
          isCapital: false,
          isAdminSubdivision: false,
          isRecommended: true,
          popularity: 95,
          attractions: [...city.highlights],
          description: `${city.country} destinations including ${city.name}.`,
          cityId: city.id
        };
        entries.push(countryEntry);
      }

      // 3. Highlight / Attraction entries (e.g. Eiffel Tower, Colosseum, Central Park, Arashiyama)
      for (const highlight of city.highlights) {
        const normHighlight = normalizeText(highlight);
        const attEntry: GeoSearchEntry = {
          name: highlight,
          normName: normHighlight,
          country: city.country,
          countryCode,
          continent: city.continent,
          type: 'attraction',
          lat,
          lon,
          isCapital: false,
          isAdminSubdivision: false,
          isRecommended: true,
          popularity: city.popularity - 1,
          attractions: [highlight],
          description: `Famous attraction in ${city.name}, ${city.country}.`,
          cityId: city.id
        };
        entries.push(attEntry);
      }
    }

    // Sort index alphabetically for fast scanning
    entries.sort((a, b) => a.normName.localeCompare(b.normName));
    this.index = entries;

    // Sort recommended entries by popularity (descending)
    recommended.sort((a, b) => b.popularity - a.popularity || a.name.localeCompare(b.name));
    this.recommendedDestinations = recommended;

    this.loaded = true;
  }

  // -------------------------------------------------------------------------
  // Search
  // -------------------------------------------------------------------------

  /**
   * Search destinations across curated cities, countries, and landmark attractions.
   * Matches city names, countries, continents, and highlight keywords.
   */
  async searchDestinations(query: string): Promise<City[]> {
    if (!query || !query.trim()) return [];
    await this.load();

    const normQ = normalizeText(query);
    if (!normQ) return [];

    // Collect and score candidate entries
    const scoredMap = new Map<string, { city: City; score: number }>();

    for (const entry of this.index) {
      let matchScore = 0;

      if (entry.normName === normQ) {
        matchScore = 150;
      } else if (entry.normName.startsWith(normQ)) {
        matchScore = 90;
      } else if (entry.normName.includes(normQ)) {
        matchScore = 50;
      } else if (normQ.length >= 3 && (
        normalizeText(entry.country).includes(normQ) ||
        normalizeText(entry.continent).includes(normQ) ||
        entry.attractions.some((a) => normalizeText(a).includes(normQ))
      )) {
        matchScore = 40;
      }

      if (matchScore > 0 && entry.cityId) {
        const city = this.getCachedCity(entry.cityId);
        if (city) {
          const totalScore = matchScore + entry.popularity + (entry.isCapital ? 15 : 0) + (entry.type === 'city' ? 20 : 0);
          const existing = scoredMap.get(city.id);
          if (!existing || totalScore > existing.score) {
            scoredMap.set(city.id, { city, score: totalScore });
          }
        }
      }
    }

    // Direct check against curated CITIES_DATA for partial descriptions/highlights
    for (const city of CITIES_DATA) {
      if (scoredMap.has(city.id)) continue;

      const normName = normalizeText(city.name);
      const normCountry = normalizeText(city.country);
      const normContinent = normalizeText(city.continent);
      const normDesc = normalizeText(city.description);

      let directScore = 0;
      if (normName === normQ) directScore = 150;
      else if (normName.startsWith(normQ)) directScore = 90;
      else if (normName.includes(normQ)) directScore = 60;
      else if (normCountry.startsWith(normQ)) directScore = 70;
      else if (normCountry.includes(normQ)) directScore = 45;
      else if (normContinent.startsWith(normQ)) directScore = 50;
      else if (city.highlights.some((h) => normalizeText(h).includes(normQ))) directScore = 55;
      else if (normDesc.includes(normQ)) directScore = 30;

      if (directScore > 0) {
        scoredMap.set(city.id, {
          city,
          score: directScore + city.popularity
        });
      }
    }

    const sorted = Array.from(scoredMap.values())
      .sort((a, b) => b.score - a.score)
      .map((item) => item.city);

    return sorted;
  }

  // -------------------------------------------------------------------------
  // Explore Recommendations
  // -------------------------------------------------------------------------

  /**
   * Return curated tourism-relevant destinations for Explore browsing.
   */
  async getRecommendedDestinations(options?: {
    continent?: Continent | 'all';
    costLevel?: CostLevel | 'all';
    limit?: number;
  }): Promise<City[]> {
    await this.load();

    const seen = new Set<string>();
    let pool: City[] = [];

    for (const entry of this.recommendedDestinations) {
      if (!entry.cityId || seen.has(entry.cityId)) continue;
      const city = this.getCachedCity(entry.cityId);
      if (city) {
        seen.add(entry.cityId);
        pool.push(city);
      }
    }

    // Filter by Continent
    if (options?.continent && options.continent !== 'all') {
      pool = pool.filter((d) => d.continent === options.continent);
    }

    // Filter by Cost Level
    if (options?.costLevel && options.costLevel !== 'all') {
      pool = pool.filter((d) => d.costLevel === options.costLevel);
    }

    const limit = options?.limit || 48;
    return pool.slice(0, limit);
  }

  // -------------------------------------------------------------------------
  // Cache lookup
  // -------------------------------------------------------------------------

  getCachedCity(id: string): City | undefined {
    if (!id) return undefined;
    const direct = this.cityCache.get(id) || this.cityCache.get(id.toLowerCase());
    if (direct) return direct;

    const normalizedId = normalizeText(id);
    const found = CITIES_DATA.find(
      (c) =>
        c.id.toLowerCase() === id.toLowerCase() ||
        normalizeText(c.name) === normalizedId ||
        normalizeText(generateCitySlug(c.name, c.country)) === normalizedId
    );

    if (found) {
      this.cityCache.set(id, found);
      return found;
    }

    return undefined;
  }

  isLoaded(): boolean {
    return this.loaded;
  }

  get indexSize(): number {
    return this.index.length;
  }
}

export const geographyService = new GeographyService();

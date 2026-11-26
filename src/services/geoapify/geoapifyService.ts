import type { City, Continent, CostLevel } from '../../types/city';
import type { Activity, ActivityCategory } from '../../types/activity';
import { CITIES_DATA } from '../../data/citiesData';

const GEOAPIFY_API_KEY = import.meta.env.VITE_GEOAPIFY_API_KEY || '';
const GEOCODE_AUTOCOMPLETE_URL = 'https://api.geoapify.com/v1/geocode/autocomplete';
const GEOCODE_SEARCH_URL = 'https://api.geoapify.com/v1/geocode/search';
const PLACES_URL = 'https://api.geoapify.com/v2/places';

// Known coordinates for curated sample cities
export const CURATED_CITY_COORDINATES: Record<string, { lat: number; lon: number; continent: Continent }> = {
  paris: { lat: 48.8566, lon: 2.3522, continent: 'Europe' },
  tokyo: { lat: 35.6762, lon: 139.6503, continent: 'Asia' },
  rome: { lat: 41.9028, lon: 12.4964, continent: 'Europe' },
  bali: { lat: -8.4095, lon: 115.1889, continent: 'Asia' },
  kyoto: { lat: 35.0116, lon: 135.7681, continent: 'Asia' },
  amsterdam: { lat: 52.3676, lon: 4.9041, continent: 'Europe' },
  barcelona: { lat: 41.3879, lon: 2.1699, continent: 'Europe' },
  banff: { lat: 51.1784, lon: -115.5708, continent: 'Americas' },
  'cape-town': { lat: -33.9249, lon: 18.4241, continent: 'Africa' },
  'new-york': { lat: 40.7128, lon: -74.0060, continent: 'Americas' }
};

// Curated regional hero images for dynamically fetched cities
const CONTINENT_HERO_IMAGES: Record<Continent, string[]> = {
  Europe: [
    'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=1600&q=80',
    'https://images.unsplash.com/photo-1513581166391-887a96ddeafd?auto=format&fit=crop&w=1600&q=80'
  ],
  Asia: [
    'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1600&q=80',
    'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1600&q=80'
  ],
  Americas: [
    'https://images.unsplash.com/photo-1485738422979-f5c462d49f74?auto=format&fit=crop&w=1600&q=80',
    'https://images.unsplash.com/photo-1506146332389-18140dc7b2fb?auto=format&fit=crop&w=1600&q=80'
  ],
  Africa: [
    'https://images.unsplash.com/photo-1580618672591-eb180b1a973f?auto=format&fit=crop&w=1600&q=80',
    'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?auto=format&fit=crop&w=1600&q=80'
  ],
  Oceania: [
    'https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?auto=format&fit=crop&w=1600&q=80',
    'https://images.unsplash.com/photo-1523482580672-f109ba8cb9be?auto=format&fit=crop&w=1600&q=80'
  ]
};

// In-memory cache to optimize performance and prevent API rate-limits
const cityCache = new Map<string, City>();
const placesCache = new Map<string, Activity[]>();

export class GeoapifyService {
  private apiKey: string;

  constructor() {
    this.apiKey = GEOAPIFY_API_KEY;
  }

  public isConfigured(): boolean {
    return Boolean(this.apiKey && this.apiKey.trim().length > 0);
  }

  /**
   * Search and autocomplete destinations worldwide using Geoapify Geocoding API
   * Supports cities, states, regions, islands and major tourist amenities.
   * Prioritizes live API results and keeps curated CITIES_DATA strictly as an offline fallback.
   */
  async searchCities(query: string): Promise<City[]> {
    if (!query || !query.trim()) return [];

    const normalizedQuery = query.trim().toLowerCase();

    // Curated sample cities for offline / no-key fallback
    const curatedMatches = CITIES_DATA.filter(
      (c) =>
        c.name.toLowerCase().includes(normalizedQuery) ||
        c.country.toLowerCase().includes(normalizedQuery) ||
        c.highlights.some((h) => h.toLowerCase().includes(normalizedQuery))
    );

    // If API key is not configured, fall back to curated matches
    if (!this.isConfigured()) {
      return curatedMatches;
    }

    try {
      const encodedQuery = encodeURIComponent(query.trim());

      // 1. Query autocomplete without restricting to "city" to support regions, states, islands & amenities
      const autocompletePromise = fetch(
        `${GEOCODE_AUTOCOMPLETE_URL}?text=${encodedQuery}&format=json&limit=10&apiKey=${this.apiKey}`
      )
        .then((r) => (r.ok ? r.json() : { results: [] }))
        .catch(() => ({ results: [] }));

      // 2. Query search endpoint in parallel for richer semantic geocoding of world destinations
      const searchPromise = fetch(
        `${GEOCODE_SEARCH_URL}?text=${encodedQuery}&format=json&limit=6&apiKey=${this.apiKey}`
      )
        .then((r) => (r.ok ? r.json() : { results: [] }))
        .catch(() => ({ results: [] }));

      const [autoData, searchData] = await Promise.all([autocompletePromise, searchPromise]);

      const rawResults: any[] = [
        ...(Array.isArray(searchData.results) ? searchData.results : []),
        ...(Array.isArray(autoData.results) ? autoData.results : [])
      ];

      if (rawResults.length === 0) {
        return curatedMatches;
      }

      // Filter to relevant geographic and tourist destination types
      const allowedTypes = ['city', 'state', 'country', 'amenity', 'locality', 'county', 'district', 'suburb'];
      const filtered = rawResults.filter(
        (r) => (r.result_type && allowedTypes.includes(r.result_type)) || r.city || r.name
      );

      // Score and prioritize relevant results
      filtered.sort((a, b) => {
        let scoreA = (a.rank?.importance || 0.4) * 5 + (a.rank?.popularity || 0) * 0.5 + (a.rank?.confidence || 0);
        let scoreB = (b.rank?.importance || 0.4) * 5 + (b.rank?.popularity || 0) * 0.5 + (b.rank?.confidence || 0);

        const nameA = (a.name || a.city || a.state || '').toLowerCase();
        const nameB = (b.name || b.city || b.state || '').toLowerCase();

        if (nameA === normalizedQuery) scoreA += 15;
        if (nameB === normalizedQuery) scoreB += 15;
        else if (nameA.startsWith(normalizedQuery)) scoreA += 7;
        else if (nameB.startsWith(normalizedQuery)) scoreB += 7;

        if (['city', 'state', 'country', 'amenity'].includes(a.result_type)) scoreA += 4;
        if (['city', 'state', 'country', 'amenity'].includes(b.result_type)) scoreB += 4;

        return scoreB - scoreA;
      });

      // Deduplicate results by name and country
      const seen = new Set<string>();
      const geoapifyCities: City[] = [];

      for (let index = 0; index < filtered.length; index++) {
        const result = filtered[index];
        const destinationName = result.name || result.city || result.state || result.address_line1 || 'Destination';
        const country = result.country || result.state || 'International';
        const key = `${destinationName.toLowerCase()}-${country.toLowerCase()}`;

        if (seen.has(key)) continue;
        seen.add(key);

        const countryCode = (result.country_code || '').toUpperCase();
        const continent = this.detectContinent(countryCode);
        const citySlug = this.generateCitySlug(destinationName, country);
        const lat = result.lat;
        const lon = result.lon;

        // Check if there is an authentic curated entry to preserve rich photography and details
        const curated = CITIES_DATA.find(
          (c) =>
            c.id.toLowerCase() === citySlug.toLowerCase() ||
            (c.name.toLowerCase() === destinationName.toLowerCase() &&
              c.country.toLowerCase() === country.toLowerCase())
        );

        if (curated) {
          const enrichedCity: City = {
            ...curated,
            id: citySlug,
            lat: lat ?? curated.lat,
            lon: lon ?? curated.lon
          };
          cityCache.set(citySlug, enrichedCity);
          cityCache.set(curated.id, enrichedCity);
          geoapifyCities.push(enrichedCity);
        } else {
          const heroImages = CONTINENT_HERO_IMAGES[continent] || CONTINENT_HERO_IMAGES.Europe;
          const heroImage = heroImages[index % heroImages.length];

          const avgDailyCostUSD = this.estimateCityCost(continent, countryCode);
          const costLevel: CostLevel = avgDailyCostUSD < 100 ? 'budget' : avgDailyCostUSD > 180 ? 'luxury' : 'moderate';
          const costIndex = costLevel === 'budget' ? 1 : costLevel === 'luxury' ? 3 : 2;

          const highlights: string[] = [destinationName, result.state, country].filter(
            (item, i, arr): item is string => Boolean(item) && arr.indexOf(item) === i
          );

          const formattedLocation = result.formatted || [destinationName, result.state, country].filter(Boolean).join(', ');

          const dynamicCity: City = {
            id: citySlug,
            name: destinationName,
            country,
            continent,
            heroImage,
            galleryImages: heroImages,
            tagline: formattedLocation,
            description: result.formatted
              ? `${destinationName} is located in ${[result.state, country].filter(Boolean).join(', ')}.`
              : `${destinationName}, ${country}.`,
            costLevel,
            costIndex,
            avgDailyCostUSD,
            popularity: result.rank?.importance
              ? Math.min(99, Math.max(65, Math.round(result.rank.importance * 100)))
              : 80,
            recommendedDurationDays: result.result_type === 'state' || result.result_type === 'country' ? 5 : 3,
            bestTimeToVisit: lat !== undefined && lat < 0 ? 'November – March' : 'May – October',
            highlights,
            lat,
            lon
          };

          cityCache.set(citySlug, dynamicCity);
          cityCache.set(destinationName.toLowerCase(), dynamicCity);
          geoapifyCities.push(dynamicCity);
        }

        if (geoapifyCities.length >= 8) break;
      }

      // Return Geoapify API results as primary; fallback to curated matches only if API returned nothing
      if (geoapifyCities.length > 0) {
        return geoapifyCities;
      }
      return curatedMatches;
    } catch (err) {
      console.warn('Failed to fetch from Geoapify Geocoding API, using fallback data:', err);
      return curatedMatches;
    }
  }

  public getCityFromCache(id: string): City | undefined {
    return cityCache.get(id) || cityCache.get(id.toLowerCase());
  }

  async getCityById(id: string): Promise<City | null> {
    if (!id) return null;

    // 1. Check in-memory cache for dynamic or curated cities
    const cached = this.getCityFromCache(id);
    if (cached) return cached;

    // 2. Check curated cities
    const curated = CITIES_DATA.find((c) => c.id.toLowerCase() === id.toLowerCase());
    if (curated) return curated;

    // 3. Search via Geoapify API
    try {
      const cleanName = id.replace(/-/g, ' ');
      const searchResults = await this.searchCities(cleanName);
      if (searchResults.length > 0) {
        return searchResults[0];
      }
    } catch {
      // Fallback
    }

    return null;
  }

  /**
   * Fetch real attractions, places, and activities using Geoapify Places API
   */
  async getPlacesForCity(cityId: string, cityName?: string): Promise<Activity[]> {
    // 1. Check in-memory places cache
    if (placesCache.has(cityId)) {
      return placesCache.get(cityId)!;
    }

    // 2. Resolve coordinates for city
    let lat: number | undefined;
    let lon: number | undefined;
    let name: string = cityName || cityId;

    const curatedMatch = CITIES_DATA.find((c) => c.id.toLowerCase() === cityId.toLowerCase());
    if (curatedMatch && curatedMatch.lat !== undefined && curatedMatch.lon !== undefined) {
      lat = curatedMatch.lat;
      lon = curatedMatch.lon;
      name = curatedMatch.name;
    } else if (CURATED_CITY_COORDINATES[cityId]) {
      lat = CURATED_CITY_COORDINATES[cityId].lat;
      lon = CURATED_CITY_COORDINATES[cityId].lon;
    } else if (cityCache.has(cityId)) {
      const cached = cityCache.get(cityId)!;
      lat = cached.lat;
      lon = cached.lon;
      name = cached.name;
    } else {
      // Fallback: search city by name to obtain coordinates
      const lookup = await this.searchCities(cityName || cityId);
      if (lookup.length > 0 && lookup[0].lat && lookup[0].lon) {
        lat = lookup[0].lat;
        lon = lookup[0].lon;
        name = lookup[0].name;
      }
    }

    if (!this.isConfigured() || lat === undefined || lon === undefined) {
      return [];
    }

    try {
      // Prioritize genuine visitor experiences: heritage, museums, culture, attractions, parks, dining, shopping malls
      const categories = 'heritage,entertainment.museum,entertainment.culture,tourism.attraction,leisure.park,natural,catering.restaurant,commercial.shopping_mall';
      const radiusMeters = 10000;
      const limit = 40;

      const url = `${PLACES_URL}?categories=${categories}&filter=circle:${lon},${lat},${radiusMeters}&bias=proximity:${lon},${lat}&limit=${limit}&apiKey=${this.apiKey}`;
      const response = await fetch(url);

      if (!response.ok) {
        console.warn('Geoapify Places API returned non-OK status:', response.status);
        return [];
      }

      const data = await response.json();
      if (!data || !Array.isArray(data.features) || data.features.length === 0) {
        return [];
      }

      const seenNames = new Set<string>();
      const scoredFeatures: { feat: any; score: number }[] = [];

      for (const feat of data.features) {
        const props = feat.properties;
        if (!props || !props.name || typeof props.name !== 'string') continue;

        const placeName = props.name.trim();
        if (placeName.length < 2) continue;

        // Filter out street names / house numbers used as place names
        if (
          /^(rue|street|avenue|boulevard|road|way|strada|via|calle|platz|square|lane|drive|court)\s+/i.test(
            placeName
          ) ||
          /^\d+\s+/.test(placeName)
        ) {
          continue;
        }

        // Filter out internal code-like identifiers (e.g. PA_1570)
        if (/^[A-Z0-9_\-]{2,8}$/.test(placeName)) continue;

        // Filter out news-like text, war citations, plaques, memorials, or full sentences
        if (placeName.length > 55 || placeName.split(/\s+/).length > 7) continue;
        if (
          /(plaque|memorial|monument aux morts|morts pour|fusill|st[eè]le|hommage|guerre|bataille|ordre de l'arm|gouvernement provisoire|conseil ministre|comm[eé]moration)/i.test(
            placeName
          )
        ) {
          continue;
        }

        // Filter out minor street artworks, public benches, toilets, waste baskets
        const cats: string[] = props.categories || [];
        if (
          cats.includes('tourism.attraction.artwork') ||
          cats.includes('tourism.sights.memorial') ||
          cats.includes('amenity.bench') ||
          cats.includes('amenity.toilets') ||
          cats.includes('amenity.waste_basket')
        ) {
          continue;
        }

        // Deduplicate places with the same normalized name
        const normName = placeName
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '');
        if (seenNames.has(normName)) continue;
        seenNames.add(normName);

        // Prioritize genuine visitor attractions: museums, heritage, cultural landmarks, parks
        let score = 0;
        if (cats.some((c) => c.includes('museum') || c.includes('heritage') || c.includes('culture'))) {
          score += 10;
        } else if (cats.some((c) => c.includes('attraction') || c.includes('natural') || c.includes('park'))) {
          score += 7;
        } else if (cats.some((c) => c.includes('shopping') || c.includes('commercial'))) {
          score += 4;
        } else if (cats.some((c) => c.includes('restaurant'))) {
          score += 2;
        }

        scoredFeatures.push({ feat, score });
      }

      // Sort by tourism relevance priority
      scoredFeatures.sort((a, b) => b.score - a.score);

      const neutralFallback =
        'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=800&q=80';

      const activities: Activity[] = scoredFeatures.map(({ feat }, idx) => {
        const props = feat.properties;
        const placeName = props.name.trim();
        const category = this.mapGeoapifyCategory(props.categories || []);

        const locationName = props.street || props.suburb || props.district || props.city || name;
        const formattedAddress = props.formatted || props.address_line2 || `${placeName}, ${locationName}`;

        const isFree =
          (props.categories && props.categories.includes('free')) ||
          props.datasource?.raw?.fee === 'no';
        const costUSD = isFree ? 0 : undefined;

        const activity: Activity = {
          id: `geo-act-${props.place_id ? props.place_id.slice(-8) : idx}-${cityId}`,
          cityId,
          name: placeName,
          category,
          description: formattedAddress,
          image: neutralFallback,
          costUSD,
          durationHours: undefined,
          rating: undefined,
          locationName,
          tags: [category, locationName].filter(Boolean)
        };

        return activity;
      });

      // Cache results
      placesCache.set(cityId, activities);
      return activities;
    } catch (err) {
      console.warn('Failed to fetch from Geoapify Places API, fallback to curated activities:', err);
      return [];
    }
  }

  /**
   * Helper to map Geoapify categories to GlobeTrotter ActivityCategory
   */
  private mapGeoapifyCategory(categories: string[]): ActivityCategory {
    const catStr = categories.join(' ').toLowerCase();

    if (catStr.includes('catering') || catStr.includes('restaurant') || catStr.includes('cafe') || catStr.includes('food')) {
      return 'food';
    }
    if (catStr.includes('natural') || catStr.includes('park') || catStr.includes('garden') || catStr.includes('beach')) {
      return 'nature';
    }
    if (catStr.includes('shopping') || catStr.includes('commercial') || catStr.includes('mall') || catStr.includes('market')) {
      return 'shopping';
    }
    if (catStr.includes('heritage') || catStr.includes('museum') || catStr.includes('artwork') || catStr.includes('monument') || catStr.includes('memorial') || catStr.includes('culture')) {
      return 'culture';
    }
    if (catStr.includes('sport') || catStr.includes('activity') || catStr.includes('adventure') || catStr.includes('hiking')) {
      return 'adventure';
    }
    if (catStr.includes('entertainment') || catStr.includes('theatre') || catStr.includes('cinema') || catStr.includes('leisure')) {
      return 'entertainment';
    }

    return 'sightseeing';
  }

  private detectContinent(countryCode: string): Continent {
    const europeCodes = ['FR', 'IT', 'DE', 'GB', 'ES', 'NL', 'PT', 'GR', 'CH', 'AT', 'BE', 'CZ', 'PL', 'SE', 'NO', 'DK', 'FI', 'IE', 'IS', 'HU'];
    const asiaCodes = ['JP', 'CN', 'KR', 'ID', 'TH', 'VN', 'SG', 'MY', 'IN', 'AE', 'SA', 'PH', 'TR', 'TW', 'HK', 'MV', 'NP', 'LK'];
    const americasCodes = ['US', 'CA', 'MX', 'BR', 'AR', 'CO', 'CL', 'PE', 'CR', 'PA', 'JM'];
    const africaCodes = ['ZA', 'EG', 'MA', 'KE', 'TZ', 'NG', 'GH', 'UG', 'NA', 'ET', 'SN'];
    const oceaniaCodes = ['AU', 'NZ', 'FJ', 'PF'];

    if (europeCodes.includes(countryCode)) return 'Europe';
    if (asiaCodes.includes(countryCode)) return 'Asia';
    if (americasCodes.includes(countryCode)) return 'Americas';
    if (africaCodes.includes(countryCode)) return 'Africa';
    if (oceaniaCodes.includes(countryCode)) return 'Oceania';

    return 'Europe';
  }

  private estimateCityCost(continent: Continent, countryCode: string): number {
    if (['US', 'CH', 'NO', 'IS', 'DK'].includes(countryCode)) return 210;
    if (continent === 'Europe') return 165;
    if (continent === 'Americas') return 145;
    if (continent === 'Asia') return 120;
    if (continent === 'Africa') return 85;
    if (continent === 'Oceania') return 175;
    return 130;
  }

  private generateCitySlug(name: string, country: string): string {
    const cleanName = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const cleanCountry = country.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    return `${cleanName}-${cleanCountry}`;
  }
}

export const geoapifyService = new GeoapifyService();

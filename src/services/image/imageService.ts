/**
 * ImageService — Primary Unsplash & fallback Wikimedia Commons photo integration
 *
 * Requirements:
 *  1. Uses VITE_UNSPLASH_ACCESS_KEY as the primary source for destination & attraction photos.
 *  2. Falls back to Wikimedia Commons API when Unsplash returns no results or rate-limits.
 *  3. Automatically matches photos using destination/attraction names and locations.
 *  4. In-memory and persistent (localStorage) caching to avoid duplicate API requests.
 *  5. Includes proper photographer and platform attribution as per API guidelines.
 *  6. Handles missing or broken images gracefully with reliable fallbacks.
 */

import type { PhotoResult, ImageAttribution, City, Activity } from '../../types';

export type { PhotoResult, ImageAttribution };

const UNSPLASH_ACCESS_KEY = import.meta.env.VITE_UNSPLASH_ACCESS_KEY || '';
const UNSPLASH_SEARCH_URL = 'https://api.unsplash.com/search/photos';
const WIKIMEDIA_COMMONS_API = 'https://commons.wikimedia.org/w/api.php';

// Reliable curated fallbacks
export const RELIABLE_FALLBACK_IMAGES: Record<string, string> = {
  Europe: 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=1200&q=80',
  Asia: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1200&q=80',
  Americas: 'https://images.unsplash.com/photo-1485738422979-f5c462d49f74?auto=format&fit=crop&w=1200&q=80',
  Africa: 'https://images.unsplash.com/photo-1580618672591-eb180b1a973f?auto=format&fit=crop&w=1200&q=80',
  Oceania: 'https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?auto=format&fit=crop&w=1200&q=80',
  sightseeing: 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=800&q=80',
  culture: 'https://images.unsplash.com/photo-1518998053901-5348d3961a04?auto=format&fit=crop&w=800&q=80',
  food: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80',
  nature: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80',
  adventure: 'https://images.unsplash.com/photo-1533240332313-0db49b459ad6?auto=format&fit=crop&w=800&q=80',
  shopping: 'https://images.unsplash.com/photo-1481437156560-3205f6a55735?auto=format&fit=crop&w=800&q=80',
  entertainment: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=80',
  default: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1200&q=80'
};

const CACHE_PREFIX = 'gt_photo_v1_';
const CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function cleanHtml(html?: string): string {
  if (!html) return '';
  return html.replace(/<[^>]+>/g, '').trim();
}

function normalizeKey(str: string): string {
  return (str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '_')
    .slice(0, 100);
}

export class ImageService {
  private apiKey: string;
  private inMemoryCache = new Map<string, PhotoResult[]>();
  private inFlightRequests = new Map<string, Promise<PhotoResult[]>>();

  constructor() {
    this.apiKey = UNSPLASH_ACCESS_KEY.trim();
  }

  public isUnsplashAvailable(): boolean {
    return Boolean(this.apiKey && this.apiKey.length > 5);
  }

  /**
   * Search for high-quality photos for a destination.
   * Primary: Unsplash API
   * Fallback: Wikimedia Commons API
   */
  async getDestinationPhotos(name: string, country?: string, count: number = 5): Promise<PhotoResult[]> {
    console.log('[PHOTO DEBUG] Fetching photos for:', name, country);
    if (!name || !name.trim()) return [];

    const cacheKey = `dest_${normalizeKey(name)}_${normalizeKey(country || '')}_${count}`;

    // 1. Check in-memory and persistent cache
    const cached = this.getFromCache(cacheKey);
    console.log('[PHOTO DEBUG] Cache:', cached?.length ?? 0);
    if (cached && cached.length > 0) {
      return cached;
    }

    // 2. Check in-flight request to avoid duplicate requests
    if (this.inFlightRequests.has(cacheKey)) {
      return this.inFlightRequests.get(cacheKey)!;
    }

    const requestPromise = (async () => {
      let results: PhotoResult[] = [];

      // Primary: Unsplash
      if (this.isUnsplashAvailable()) {
        try {
          const query = [name, country].filter(Boolean).join(' ');
          results = await this.queryUnsplash(query, count);
          console.log('[PHOTO DEBUG] Unsplash results:', results.length);
        } catch (err) {
          console.warn('[ImageService] Unsplash destination query failed:', err);
        }
      }

      // Fallback: Wikimedia Commons
      if (results.length === 0) {
        try {
          const wikiQuery = [name, country].filter(Boolean).join(' ');
          results = await this.queryWikimedia(wikiQuery, count);
          console.log('[PHOTO DEBUG] Wikimedia results:', results.length);
        } catch (err) {
          console.warn('[ImageService] Wikimedia destination query failed:', err);
        }
      }

      // Only cache real photos from Unsplash or Wikimedia
      if (results.length > 0) {
        this.saveToCache(cacheKey, results);
      } else {
        // Return generic fallback for display without saving to cache,
        // allowing future requests to retry fetching real photos
        results = this.getFallbackPhotos(name, country, count);
      }

      return results;
    })().finally(() => {
      this.inFlightRequests.delete(cacheKey);
    });

    this.inFlightRequests.set(cacheKey, requestPromise);
    return requestPromise;
  }

  /**
   * Search for a photo for an attraction/activity.
   * Primary: Unsplash API
   * Fallback: Wikimedia Commons API
   */
  async getAttractionPhoto(name: string, locationName?: string, category?: string): Promise<PhotoResult | null> {
    if (!name || !name.trim()) return null;

    const cacheKey = `act_${normalizeKey(name)}_${normalizeKey(locationName || '')}_${normalizeKey(category || '')}`;

    const cached = this.getFromCache(cacheKey);
    if (cached && cached.length > 0) {
      return cached[0];
    }

    if (this.inFlightRequests.has(cacheKey)) {
      const res = await this.inFlightRequests.get(cacheKey)!;
      return res[0] || null;
    }

    const requestPromise = (async () => {
      let results: PhotoResult[] = [];

      // Primary: Unsplash
      if (this.isUnsplashAvailable()) {
        try {
          // 1. Try targeted query [name, locationName]
          const query = [name, locationName].filter(Boolean).join(' ');
          results = await this.queryUnsplash(query, 1);

          // 2. Fallback to name alone if full query yielded nothing
          if (results.length === 0 && locationName) {
            results = await this.queryUnsplash(name, 1);
          }
        } catch (err) {
          console.warn('[ImageService] Unsplash attraction query failed:', err);
        }
      }

      // Fallback: Wikimedia Commons
      if (results.length === 0) {
        try {
          // On Wikimedia, article/file titles match best with the clean place name alone
          results = await this.queryWikimedia(name, 1);

          if (results.length === 0 && locationName) {
            const query = [name, locationName].filter(Boolean).join(' ');
            results = await this.queryWikimedia(query, 1);
          }
        } catch (err) {
          console.warn('[ImageService] Wikimedia attraction query failed:', err);
        }
      }

      // Only cache real photos from Unsplash or Wikimedia
      if (results.length > 0) {
        this.saveToCache(cacheKey, results);
      } else {
        // Return neutral fallback for display without saving to cache,
        // avoiding repeating the exact same landmark photo across all cards
        const fallbackUrl = RELIABLE_FALLBACK_IMAGES.default;
        results = [
          {
            url: fallbackUrl,
            thumbUrl: fallbackUrl,
            alt: name,
            attribution: {
              photographerName: 'GlobeTrotter',
              source: 'curated',
              sourceUrl: 'https://unsplash.com/?utm_source=GlobeTrotter&utm_medium=referral'
            }
          }
        ];
      }

      return results;
    })().finally(() => {
      this.inFlightRequests.delete(cacheKey);
    });

    this.inFlightRequests.set(cacheKey, requestPromise);
    const photos = await requestPromise;
    return photos[0] || null;
  }

  /**
   * Enrich a City with high-quality photography from Unsplash or Wikimedia.
   */
  async enrichCity(city: City): Promise<City> {
    if (!city) return city;

    // Check if city already has a photo with attribution
    if (
      city.imageAttribution &&
      city.imageAttribution.source !== 'curated' &&
      city.galleryImages?.length > 0
    ) {
      return city;
    }

    try {
      const photos = await this.getDestinationPhotos(city.name, city.country, 5);
      if (photos.length > 0) {
        const heroPhoto = photos[0];
        const galleryPhotos = photos.slice(1);

        return {
          ...city,
          heroImage: heroPhoto.url,
          galleryImages: galleryPhotos.map((p) => p.url),
          imageAttribution: heroPhoto.attribution,
          galleryAttributions: galleryPhotos.map((p) => p.attribution)
        };
      }
    } catch {
      // Keep existing city data on error
    }

    return city;
  }

  /**
   * Enrich an Activity with a photo from Unsplash or Wikimedia.
   */
  async enrichActivity(activity: Activity, cityName?: string): Promise<Activity> {
    if (!activity) return activity;

    if (activity.imageAttribution) {
      return activity;
    }

    try {
      const photo = await this.getAttractionPhoto(activity.name, cityName || activity.locationName, activity.category);
      if (photo) {
        return {
          ...activity,
          image: photo.url,
          imageAttribution: photo.attribution
        };
      }
    } catch {
      // Keep existing activity on error
    }

    return activity;
  }

  /**
   * Silently trigger Unsplash download tracking endpoint as per Unsplash API terms.
   */
  public trackDownload(downloadLocation?: string): void {
    if (!downloadLocation || !this.apiKey) return;
    try {
      const sep = downloadLocation.includes('?') ? '&' : '?';
      const trackingUrl = `${downloadLocation}${sep}client_id=${encodeURIComponent(this.apiKey)}`;
      fetch(trackingUrl).catch(() => { });
    } catch {
      // Non-blocking
    }
  }

  /**
   * Get a reliable fallback image for missing or broken images.
   */
  public getReliableFallback(key?: string): string {
    if (key && RELIABLE_FALLBACK_IMAGES[key]) {
      return RELIABLE_FALLBACK_IMAGES[key];
    }
    return RELIABLE_FALLBACK_IMAGES.default;
  }

  // -------------------------------------------------------------------------
  // Private API Methods
  // -------------------------------------------------------------------------

  private async queryUnsplash(query: string, count: number): Promise<PhotoResult[]> {
    const encoded = encodeURIComponent(query);
    const url = `${UNSPLASH_SEARCH_URL}?query=${encoded}&per_page=${count}&orientation=landscape&client_id=${this.apiKey}`;

    const res = await fetch(url);
    console.log('[Unsplash] Response status:', res.status);
    if (!res.ok) {
      const errorDetails = await res.text();

      console.error('[Unsplash] Error status:', res.status);
      console.error('[Unsplash] Error details:', errorDetails);

      return [];
    }

    const data = await res.json();
    console.log('[Unsplash] Query:', query);
    console.log('[Unsplash] Results:', data.results?.length);
    console.log('[Unsplash] Photos:', data.results?.map((p: any) => p.alt_description));
    if (!data || !Array.isArray(data.results) || data.results.length === 0) {
      return [];
    }

    return data.results.map((photo: any) => ({
      url: photo.urls.regular || photo.urls.full || photo.urls.small,
      thumbUrl: photo.urls.small || photo.urls.thumb,
      alt: photo.alt_description || photo.description || query,
      attribution: {
        photographerName: photo.user?.name || 'Photographer',
        photographerUrl: photo.user?.links?.html
          ? `${photo.user.links.html}?utm_source=GlobeTrotter&utm_medium=referral`
          : undefined,
        source: 'unsplash',
        sourceUrl: 'https://unsplash.com/?utm_source=GlobeTrotter&utm_medium=referral',
        downloadLocation: photo.links?.download_location
      }
    }));
  }

  private async queryWikimedia(query: string, count: number): Promise<PhotoResult[]> {
    const encoded = encodeURIComponent(query);
    const url = `${WIKIMEDIA_COMMONS_API}?action=query&generator=search&gsrsearch=${encoded}&gsrnamespace=6&gsrlimit=${Math.max(
      count + 2,
      4
    )}&prop=imageinfo&iiprop=url|extmetadata|dimensions&iiurlwidth=1280&format=json&origin=*`;

    const res = await fetch(url);
    if (!res.ok) return [];

    const data = await res.json();
    if (!data?.query?.pages) return [];

    const pages = Object.values(data.query.pages) as any[];
    const validResults: PhotoResult[] = [];

    for (const page of pages) {
      if (!page.imageinfo || !page.imageinfo[0]) continue;
      const info = page.imageinfo[0];

      // Ignore non-photo files (e.g. svg, pdf, audio)
      const mime = (info.mime || '').toLowerCase();
      const fileUrl = (info.thumburl || info.url || '').toLowerCase();
      if (
        !mime.includes('image') ||
        mime.includes('svg') ||
        fileUrl.endsWith('.svg') ||
        fileUrl.endsWith('.pdf')
      ) {
        continue;
      }

      const rawArtist = info.extmetadata?.Artist?.value;
      const artist = cleanHtml(rawArtist) || 'Wikimedia Commons contributor';
      const cleanTitle = (page.title || '').replace(/^File:/, '').replace(/\.[^.]+$/, '');

      validResults.push({
        url: info.thumburl || info.url,
        thumbUrl: info.thumburl || info.url,
        alt: cleanTitle || query,
        attribution: {
          photographerName: artist,
          photographerUrl: info.descriptionurl || 'https://commons.wikimedia.org',
          source: 'wikimedia',
          sourceUrl: 'https://commons.wikimedia.org'
        }
      });

      if (validResults.length >= count) break;
    }

    return validResults;
  }


  private getFallbackPhotos(name: string, country?: string, _count: number = 3): PhotoResult[] {
    const fallbackUrl = RELIABLE_FALLBACK_IMAGES.default;

    return [{
      url: fallbackUrl,
      thumbUrl: fallbackUrl,
      alt: `${name} ${country || ''}`,
      attribution: {
        photographerName: 'GlobeTrotter Curated',
        source: 'curated',
        sourceUrl: 'https://unsplash.com/?utm_source=GlobeTrotter&utm_medium=referral'
      }
    }];
  }


  // -------------------------------------------------------------------------
  // Cache Methods
  // -------------------------------------------------------------------------

  private getFromCache(key: string): PhotoResult[] | null {
    // 1. In-memory
    if (this.inMemoryCache.has(key)) {
      const memResults = this.inMemoryCache.get(key)!;
      if (memResults.some((r) => r.attribution?.source === 'curated')) {
        this.inMemoryCache.delete(key);
      } else {
        return memResults;
      }
    }

    // 2. LocalStorage
    try {
      const stored = localStorage.getItem(`${CACHE_PREFIX}${key}`);
      if (stored) {
        const parsed = JSON.parse(stored);
        const results = parsed.results as PhotoResult[];
        const hasFallback = results?.some((r) => r.attribution?.source === 'curated');
        if (hasFallback) {
          localStorage.removeItem(`${CACHE_PREFIX}${key}`);
          return null;
        }

        if (Date.now() - parsed.timestamp < CACHE_TTL_MS) {
          this.inMemoryCache.set(key, results);
          return results;
        } else {
          localStorage.removeItem(`${CACHE_PREFIX}${key}`);
        }
      }
    } catch {
      // LocalStorage error fallback
    }

    return null;
  }

  private saveToCache(key: string, results: PhotoResult[]): void {
    if (!results || results.length === 0) return;

    // Do NOT cache generic/curated fallback photos
    const isFallback = results.some((r) => r.attribution?.source === 'curated');
    if (isFallback) return;

    this.inMemoryCache.set(key, results);

    try {
      const payload = {
        timestamp: Date.now(),
        results
      };
      localStorage.setItem(`${CACHE_PREFIX}${key}`, JSON.stringify(payload));
    } catch (e) {
      // LocalStorage quota handling: silently prune older keys
      try {
        const keysToRemove: string[] = [];
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k && k.startsWith(CACHE_PREFIX)) {
            keysToRemove.push(k);
            if (keysToRemove.length >= 10) break;
          }
        }
        keysToRemove.forEach((k) => localStorage.removeItem(k));
      } catch {
        // Ignored
      }
    }
  }
}

export const imageService = new ImageService();

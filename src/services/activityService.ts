import type { IActivityService } from './interfaces/IActivityService';
import type { Activity, ActivityFilterOptions } from '../types/activity';
import { ACTIVITIES_DATA } from '../data/activitiesData';
import { geoapifyService } from './geoapify/geoapifyService';
import { imageService } from './image/imageService';

export class ActivityService implements IActivityService {
  async getActivities(filters?: ActivityFilterOptions): Promise<Activity[]> {
    let results: Activity[] = [];

    if (filters?.cityId) {
      results = await this.getActivitiesByCity(filters.cityId);
    } else {
      results = [...ACTIVITIES_DATA];
    }

    if (!filters) return results;

    if (filters.category && filters.category !== 'all') {
      results = results.filter((a) => a.category === filters.category);
    }

    if (filters.maxCostUSD !== undefined) {
      results = results.filter((a) => a.costUSD !== undefined && a.costUSD <= filters.maxCostUSD!);
    }

    if (filters.searchQuery && filters.searchQuery.trim()) {
      const q = filters.searchQuery.toLowerCase().trim();
      results = results.filter(
        (a) =>
          a.name.toLowerCase().includes(q) ||
          a.description.toLowerCase().includes(q) ||
          a.tags.some((t) => t.toLowerCase().includes(q))
      );
    }

    return results;
  }

  async getActivitiesByCity(cityId: string): Promise<Activity[]> {
    if (!cityId) return [];

    const cityName = cityId.replace(/-/g, ' ');

    // 1. Get curated sample activities for this city
    const curatedForCity = ACTIVITIES_DATA.filter(
      (a) => a.cityId.toLowerCase() === cityId.toLowerCase()
    );

    // 2. Fetch live places from Geoapify Places API
    let combined = [...curatedForCity];
    try {
      const geoapifyPlaces = await geoapifyService.getPlacesForCity(cityId, cityName);

      if (geoapifyPlaces.length > 0) {
        for (const place of geoapifyPlaces) {
          const alreadyExists = combined.some(
            (c) => c.name.toLowerCase() === place.name.toLowerCase()
          );
          if (!alreadyExists) {
            combined.push(place);
          }
        }
      }
    } catch (err) {
      console.warn('Geoapify Places fetch failed, using curated activities fallback:', err);
    }

    // 3. Enrich activities with authentic place-specific photos and attribution
    try {
      const enriched = await Promise.all(
        combined.map(async (act) => {
          // If activity already has imageAttribution, return as is
          if (act.imageAttribution && act.imageAttribution.source !== 'curated') return act;
          return imageService.enrichActivity(act, cityName);
        })
      );
      return enriched;
    } catch {
      return combined;
    }
  }

  async getActivityById(id: string): Promise<Activity | null> {
    if (!id) return null;

    // Check curated activities first
    const act = ACTIVITIES_DATA.find((a) => a.id === id);
    if (act) return act;

    return null;
  }
}

export const activityService = new ActivityService();

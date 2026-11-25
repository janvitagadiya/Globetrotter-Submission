import type { IActivityService } from '../interfaces/IActivityService';
import type { Activity, ActivityFilterOptions } from '../../types/activity';
import { ACTIVITIES_DATA } from '../../data/activitiesData';

export class MockActivityService implements IActivityService {
  async getActivities(filters?: ActivityFilterOptions): Promise<Activity[]> {
    await new Promise((resolve) => setTimeout(resolve, 50));

    let results = [...ACTIVITIES_DATA];
    if (!filters) return results;

    if (filters.cityId) {
      results = results.filter((a) => a.cityId === filters.cityId);
    }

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
    return this.getActivities({ cityId });
  }

  async getActivityById(id: string): Promise<Activity | null> {
    await new Promise((resolve) => setTimeout(resolve, 30));
    const act = ACTIVITIES_DATA.find((a) => a.id === id);
    return act || null;
  }
}

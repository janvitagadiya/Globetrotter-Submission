import type { Activity, ActivityFilterOptions } from '../../types/activity';

export interface IActivityService {
  getActivities(filters?: ActivityFilterOptions): Promise<Activity[]>;
  getActivitiesByCity(cityId: string): Promise<Activity[]>;
  getActivityById(id: string): Promise<Activity | null>;
}

import type { ITripService } from './interfaces/ITripService';
import { cityService } from './cityService';
import { activityService } from './activityService';
import { MockTripService } from './mock/mockTripService';
import { geoapifyService } from './geoapify/geoapifyService';
import { storageService } from './storageService';
import { imageService } from './image/imageService';

// Service Factory / Singletons
export { cityService, activityService, geoapifyService, storageService, imageService };
export const tripService: ITripService = new MockTripService();

export type { ICityService } from './interfaces/ICityService';
export type { IActivityService } from './interfaces/IActivityService';
export type { ITripService } from './interfaces/ITripService';

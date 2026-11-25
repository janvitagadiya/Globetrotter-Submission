import type { Trip, CreateTripDTO } from '../../types/trip';

export interface ITripService {
  getTrips(userId?: string | null): Promise<Trip[]>;
  getTripById(id: string, userId?: string | null): Promise<Trip | null>;
  getTripByShareCode(shareCode: string): Promise<Trip | null>;
  createTrip(dto: CreateTripDTO, userId?: string | null): Promise<Trip>;
  updateTrip(trip: Trip, userId?: string | null): Promise<Trip>;
  deleteTrip(id: string, userId?: string | null): Promise<boolean>;
  resetToSampleData(userId?: string | null): Promise<Trip[]>;
}

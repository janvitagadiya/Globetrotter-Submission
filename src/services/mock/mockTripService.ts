import type { ITripService } from '../interfaces/ITripService';
import type { Trip, CreateTripDTO, ItineraryDay } from '../../types/trip';
import { storageService } from '../storageService';
import { SAMPLE_TRIPS } from '../../data/sampleTripsData';
import { CITIES_DATA } from '../../data/citiesData';
import { cityService } from '../cityService';
import type { City } from '../../types/city';

export class MockTripService implements ITripService {
  async getTrips(userId?: string | null): Promise<Trip[]> {
    await new Promise((resolve) => setTimeout(resolve, 50));
    return storageService.getTrips(userId);
  }

  async getTripById(id: string, userId?: string | null): Promise<Trip | null> {
    await new Promise((resolve) => setTimeout(resolve, 40));
    const trips = storageService.getTrips(userId);
    return trips.find((t) => t.id === id) || null;
  }

  async getTripByShareCode(shareCode: string): Promise<Trip | null> {
    await new Promise((resolve) => setTimeout(resolve, 40));
    return storageService.findTripByShareCode(shareCode);
  }

  async createTrip(dto: CreateTripDTO, userId?: string | null): Promise<Trip> {
    await new Promise((resolve) => setTimeout(resolve, 60));
    const trips = storageService.getTrips(userId);
    const newId = `trip-${Date.now()}`;
    const shareCode = `GT-${Math.random().toString(36).substring(2, 6).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const startDateObj = new Date(dto.startDate);
    const endDateObj = new Date(dto.endDate);
    const diffTime = Math.abs(endDateObj.getTime() - startDateObj.getTime());
    const dayCount = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1);

    let initialCity: City | null = null;
    if (dto.initialCityId) {
      initialCity = await cityService.getCityById(dto.initialCityId);
      if (!initialCity) {
        initialCity = CITIES_DATA.find((c) => c.id === dto.initialCityId) || null;
      }
    }
    if (!initialCity) {
      initialCity = CITIES_DATA[0];
    }

    const itineraryDays: ItineraryDay[] = [];
    for (let i = 0; i < dayCount; i++) {
      const dayDate = new Date(startDateObj);
      dayDate.setDate(startDateObj.getDate() + i);
      const dateStr = dayDate.toISOString().split('T')[0];

      itineraryDays.push({
        id: `day-${newId}-${i + 1}`,
        dayNumber: i + 1,
        date: dateStr,
        cityId: initialCity?.id || 'paris',
        cityName: initialCity?.name || 'Paris',
        activities: []
      });
    }

    const newTrip: Trip = {
      id: newId,
      userId: userId || undefined,
      title: dto.title,
      description: dto.description || `Exploring ${initialCity?.name || 'destinations'} across ${dayCount} days.`,
      coverImage:
        dto.coverImage ||
        initialCity?.heroImage ||
        'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1600&q=80',
      startDate: dto.startDate,
      endDate: dto.endDate,
      travelersCount: dto.travelersCount || 1,
      currency: dto.currency || 'USD',
      cities: initialCity
        ? [
            {
              id: `tc-${Date.now()}-1`,
              cityId: initialCity.id,
              cityName: initialCity.name,
              country: initialCity.country,
              image: initialCity.heroImage,
              arrivalDate: dto.startDate,
              departureDate: dto.endDate,
              order: 1
            }
          ]
        : [],
      itineraryDays,
      customCosts: {
        accommodationPerNightUSD: initialCity?.costLevel === 'luxury' ? 180 : initialCity?.costLevel === 'budget' ? 60 : 120,
        foodPerDayUSD: initialCity?.costLevel === 'luxury' ? 80 : initialCity?.costLevel === 'budget' ? 35 : 55,
        transportUSD: 100,
        otherUSD: 50
      },
      isPublic: true,
      shareCode,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    trips.unshift(newTrip);
    storageService.saveTrips(trips, userId);
    return newTrip;
  }

  async updateTrip(trip: Trip, userId?: string | null): Promise<Trip> {
    await new Promise((resolve) => setTimeout(resolve, 50));
    const trips = storageService.getTrips(userId);
    const index = trips.findIndex((t) => t.id === trip.id);
    const updated = {
      ...trip,
      updatedAt: new Date().toISOString()
    };

    if (index !== -1) {
      trips[index] = updated;
    } else {
      trips.unshift(updated);
    }

    storageService.saveTrips(trips, userId);
    return updated;
  }

  async deleteTrip(id: string, userId?: string | null): Promise<boolean> {
    await new Promise((resolve) => setTimeout(resolve, 40));
    const trips = storageService.getTrips(userId);
    const filtered = trips.filter((t) => t.id !== id);
    storageService.saveTrips(filtered, userId);
    return true;
  }

  async resetToSampleData(userId?: string | null): Promise<Trip[]> {
    await new Promise((resolve) => setTimeout(resolve, 60));
    storageService.saveTrips(SAMPLE_TRIPS, userId);
    return SAMPLE_TRIPS;
  }
}

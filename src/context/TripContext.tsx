import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import type { Trip, CreateTripDTO, ItineraryActivity, ItineraryDay, TripCity, City } from '../types';
import { tripService, storageService } from '../services';
import { synchronizeTripRoute } from '../utils/routeUtils';
import { useAuth } from './AuthContext';

interface TripContextType {
  trips: Trip[];
  activeTrip: Trip | null;
  loading: boolean;
  loadTrips: () => Promise<void>;
  loadTripById: (id: string) => Promise<Trip | null>;
  getTripByShareCode: (shareCode: string) => Promise<Trip | null>;
  createTrip: (dto: CreateTripDTO) => Promise<Trip>;
  updateTrip: (trip: Trip) => Promise<Trip>;
  deleteTrip: (id: string) => Promise<boolean>;
  setActiveTrip: (trip: Trip | null) => void;
  addActivityToDay: (tripId: string, dayId: string, activity: Omit<ItineraryActivity, 'id'>) => Promise<void>;
  removeActivityFromDay: (tripId: string, dayId: string, activityId: string) => Promise<void>;
  updateActivityInDay: (tripId: string, dayId: string, activity: ItineraryActivity) => Promise<void>;
  addCityToTrip: (tripId: string, city: City, stayDays?: number) => Promise<void>;
  removeCityFromTrip: (tripId: string, cityId: string) => Promise<void>;
  reorderCities: (tripId: string, cities: TripCity[]) => Promise<void>;
  updateItineraryDays: (tripId: string, days: ItineraryDay[]) => Promise<void>;
  resetDemoData: () => Promise<void>;
}

const TripContext = createContext<TripContextType | undefined>(undefined);

export const TripProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const prevUserIdRef = useRef<string | null>(userId);

  const [trips, setTrips] = useState<Trip[]>([]);
  const [activeTrip, setActiveTrip] = useState<Trip | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const loadTrips = useCallback(async () => {
    setLoading(true);
    try {
      storageService.setActiveUser(userId);
      const data = await tripService.getTrips(userId);
      setTrips(data);
      if (activeTrip) {
        const refreshed = data.find((t) => t.id === activeTrip.id);
        setActiveTrip(refreshed || null);
      }
    } catch (e) {
      console.error('Error loading trips', e);
    } finally {
      setLoading(false);
    }
  }, [userId, activeTrip]);

  useEffect(() => {
    // When user changes (login, logout, or account switch)
    if (prevUserIdRef.current !== userId) {
      prevUserIdRef.current = userId;
      // Immediately clear previous user's data from active React context
      setTrips([]);
      setActiveTrip(null);
    }
    loadTrips();
  }, [userId]);

  const loadTripById = async (id: string): Promise<Trip | null> => {
    setLoading(true);
    try {
      const trip = await tripService.getTripById(id, userId);
      if (trip) {
        setActiveTrip(trip);
      }
      return trip;
    } finally {
      setLoading(false);
    }
  };

  const getTripByShareCode = async (shareCode: string): Promise<Trip | null> => {
    return tripService.getTripByShareCode(shareCode);
  };

  const createTrip = async (dto: CreateTripDTO): Promise<Trip> => {
    const newTrip = await tripService.createTrip(dto, userId);
    setTrips((prev) => [newTrip, ...prev]);
    setActiveTrip(newTrip);
    return newTrip;
  };

  const updateTrip = async (trip: Trip): Promise<Trip> => {
    const updated = await tripService.updateTrip(trip, userId);
    setTrips((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    if (activeTrip?.id === updated.id) {
      setActiveTrip(updated);
    }
    return updated;
  };

  const deleteTrip = async (id: string): Promise<boolean> => {
    const success = await tripService.deleteTrip(id, userId);
    if (success) {
      setTrips((prev) => prev.filter((t) => t.id !== id));
      if (activeTrip?.id === id) {
        setActiveTrip(null);
      }
    }
    return success;
  };

  const addActivityToDay = async (
    tripId: string,
    dayId: string,
    activityData: Omit<ItineraryActivity, 'id'>
  ): Promise<void> => {
    const targetTrip = trips.find((t) => t.id === tripId) || activeTrip;
    if (!targetTrip) return;

    const newActivity: ItineraryActivity = {
      ...activityData,
      id: `ia-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`
    };

    const updatedDays = targetTrip.itineraryDays.map((day) => {
      if (day.id === dayId) {
        return {
          ...day,
          activities: [...day.activities, newActivity]
        };
      }
      return day;
    });

    const updatedTrip = { ...targetTrip, itineraryDays: updatedDays, updatedAt: new Date().toISOString() };
    await updateTrip(updatedTrip);
  };

  const removeActivityFromDay = async (
    tripId: string,
    dayId: string,
    activityId: string
  ): Promise<void> => {
    const targetTrip = trips.find((t) => t.id === tripId) || activeTrip;
    if (!targetTrip) return;

    const updatedDays = targetTrip.itineraryDays.map((day) => {
      if (day.id === dayId) {
        return {
          ...day,
          activities: day.activities.filter((a) => a.id !== activityId)
        };
      }
      return day;
    });

    const updatedTrip = { ...targetTrip, itineraryDays: updatedDays, updatedAt: new Date().toISOString() };
    await updateTrip(updatedTrip);
  };

  const updateActivityInDay = async (
    tripId: string,
    dayId: string,
    activity: ItineraryActivity
  ): Promise<void> => {
    const targetTrip = trips.find((t) => t.id === tripId) || activeTrip;
    if (!targetTrip) return;

    const updatedDays = targetTrip.itineraryDays.map((day) => {
      if (day.id === dayId) {
        return {
          ...day,
          activities: day.activities.map((a) => (a.id === activity.id ? activity : a))
        };
      }
      return day;
    });

    const updatedTrip = { ...targetTrip, itineraryDays: updatedDays, updatedAt: new Date().toISOString() };
    await updateTrip(updatedTrip);
  };

  const addCityToTrip = async (
    tripId: string,
    city: City,
    stayDays: number = 3
  ): Promise<void> => {
    const targetTrip = trips.find((t) => t.id === tripId) || activeTrip;
    if (!targetTrip) return;

    const duration = Math.max(1, stayDays);
    const candidateCity: TripCity = {
      id: `tc-${Date.now()}`,
      cityId: city.id,
      cityName: city.name,
      country: city.country,
      image: city.heroImage,
      arrivalDate: '2000-01-01',
      departureDate: `2000-01-${String(duration).padStart(2, '0')}`,
      order: targetTrip.cities.length + 1
    };

    const newCities = [...targetTrip.cities, candidateCity];
    const synced = synchronizeTripRoute(newCities, targetTrip.startDate, targetTrip.itineraryDays, targetTrip.id);

    const updatedTrip: Trip = {
      ...targetTrip,
      cities: synced.cities,
      itineraryDays: synced.itineraryDays,
      startDate: synced.startDate,
      endDate: synced.endDate,
      updatedAt: new Date().toISOString()
    };

    await updateTrip(updatedTrip);
  };

  const removeCityFromTrip = async (tripId: string, cityId: string): Promise<void> => {
    const targetTrip = trips.find((t) => t.id === tripId) || activeTrip;
    if (!targetTrip) return;

    const remainingCities = targetTrip.cities.filter((c) => c.cityId !== cityId);
    const synced = synchronizeTripRoute(remainingCities, targetTrip.startDate, targetTrip.itineraryDays, targetTrip.id);

    const updatedTrip: Trip = {
      ...targetTrip,
      cities: synced.cities,
      itineraryDays: synced.itineraryDays,
      startDate: synced.startDate,
      endDate: synced.endDate,
      updatedAt: new Date().toISOString()
    };

    await updateTrip(updatedTrip);
  };

  const reorderCities = async (tripId: string, cities: TripCity[]): Promise<void> => {
    const targetTrip = trips.find((t) => t.id === tripId) || activeTrip;
    if (!targetTrip) return;

    const synced = synchronizeTripRoute(cities, targetTrip.startDate, targetTrip.itineraryDays, targetTrip.id);

    const updatedTrip: Trip = {
      ...targetTrip,
      cities: synced.cities,
      itineraryDays: synced.itineraryDays,
      startDate: synced.startDate,
      endDate: synced.endDate,
      updatedAt: new Date().toISOString()
    };

    await updateTrip(updatedTrip);
  };

  const updateItineraryDays = async (tripId: string, days: ItineraryDay[]): Promise<void> => {
    const targetTrip = trips.find((t) => t.id === tripId) || activeTrip;
    if (!targetTrip) return;

    const updatedTrip = { ...targetTrip, itineraryDays: days, updatedAt: new Date().toISOString() };
    await updateTrip(updatedTrip);
  };

  const resetDemoData = async (): Promise<void> => {
    setLoading(true);
    try {
      const sample = await tripService.resetToSampleData(userId);
      setTrips(sample);
      setActiveTrip(sample[0] || null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <TripContext.Provider
      value={{
        trips,
        activeTrip,
        loading,
        loadTrips,
        loadTripById,
        getTripByShareCode,
        createTrip,
        updateTrip,
        deleteTrip,
        setActiveTrip,
        addActivityToDay,
        removeActivityFromDay,
        updateActivityInDay,
        addCityToTrip,
        removeCityFromTrip,
        reorderCities,
        updateItineraryDays,
        resetDemoData
      }}
    >
      {children}
    </TripContext.Provider>
  );
};

export const useTrip = (): TripContextType => {
  const context = useContext(TripContext);
  if (!context) {
    throw new Error('useTrip must be used within a TripProvider');
  }
  return context;
};

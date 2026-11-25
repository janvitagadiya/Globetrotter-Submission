import type { Trip } from '../types/trip';
import type { UserProfile, SavedDestinationItem } from '../types/user';
import { SAMPLE_TRIPS } from '../data/sampleTripsData';

const DEFAULT_USER: UserProfile = {
  id: 'user-default-1',
  name: 'Alex Rivera',
  email: 'alex.rivera@example.com',
  avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
  homeCountry: 'United States',
  preferredCurrency: 'USD',
  bio: 'Photographer & cultural wanderer exploring historic cities and mountain trails.'
};

const DEFAULT_SAVED: SavedDestinationItem[] = [
  { id: 'save-1', cityId: 'tokyo', savedAt: '2026-08-20T10:00:00.000Z' },
  { id: 'save-2', cityId: 'rome', savedAt: '2026-08-21T12:00:00.000Z' }
];

let activeUserId: string | null = null;

export const storageService = {
  setActiveUser(userId: string | null): void {
    activeUserId = userId;
  },

  getActiveUser(): string | null {
    return activeUserId;
  },

  getTripsKey(userId?: string | null): string {
    const uid = userId !== undefined ? userId : activeUserId;
    return uid ? `globetrotter_trips_user_${uid}` : 'globetrotter_trips_guest';
  },

  getSavedKey(userId?: string | null): string {
    const uid = userId !== undefined ? userId : activeUserId;
    return uid ? `globetrotter_saved_user_${uid}` : 'globetrotter_saved_guest';
  },

  getUserKey(userId?: string | null): string {
    const uid = userId !== undefined ? userId : activeUserId;
    return uid ? `globetrotter_user_${uid}` : 'globetrotter_user_guest';
  },

  getTrips(userId?: string | null): Trip[] {
    try {
      const key = this.getTripsKey(userId);
      const data = localStorage.getItem(key);
      if (!data) {
        const uid = userId !== undefined ? userId : activeUserId;
        // For guest, inherit from legacy key if it exists
        if (!uid) {
          const legacy = localStorage.getItem('globetrotter_trips_v1');
          if (legacy) {
            try {
              const parsed: Trip[] = JSON.parse(legacy);
              this.saveTrips(parsed, uid);
              return parsed;
            } catch {}
          }
        }
        // Initialize new user / guest with SAMPLE_TRIPS
        this.saveTrips(SAMPLE_TRIPS, uid);
        return SAMPLE_TRIPS;
      }
      return JSON.parse(data);
    } catch {
      return SAMPLE_TRIPS;
    }
  },

  saveTrips(trips: Trip[], userId?: string | null): void {
    try {
      const key = this.getTripsKey(userId);
      localStorage.setItem(key, JSON.stringify(trips));
    } catch (e) {
      console.error('Failed to save trips to localStorage', e);
    }
  },

  findTripByShareCode(shareCode: string): Trip | null {
    const targetCode = shareCode.toLowerCase().trim();
    // 1. Check current active trips
    const currentTrips = this.getTrips();
    const foundCurrent = currentTrips.find((t) => t.shareCode?.toLowerCase() === targetCode);
    if (foundCurrent) return foundCurrent;

    // 2. Scan all globetrotter_trips_* keys in localStorage
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && (key.startsWith('globetrotter_trips_') || key === 'globetrotter_trips_v1')) {
          const raw = localStorage.getItem(key);
          if (raw) {
            try {
              const parsed: Trip[] = JSON.parse(raw);
              const match = parsed.find((t) => t.shareCode?.toLowerCase() === targetCode);
              if (match) return match;
            } catch {}
          }
        }
      }
    } catch {}

    // 3. Fallback to sample trips
    return SAMPLE_TRIPS.find((t) => t.shareCode?.toLowerCase() === targetCode) || null;
  },

  getSaved(userId?: string | null): SavedDestinationItem[] {
    try {
      const key = this.getSavedKey(userId);
      const data = localStorage.getItem(key);
      if (!data) {
        const uid = userId !== undefined ? userId : activeUserId;
        // For guest, inherit from legacy key if it exists
        if (!uid) {
          const legacy = localStorage.getItem('globetrotter_saved_v1');
          if (legacy) {
            try {
              const parsed: SavedDestinationItem[] = JSON.parse(legacy);
              this.saveSaved(parsed, uid);
              return parsed;
            } catch {}
          }
        }
        this.saveSaved(DEFAULT_SAVED, uid);
        return DEFAULT_SAVED;
      }
      return JSON.parse(data);
    } catch {
      return DEFAULT_SAVED;
    }
  },

  saveSaved(saved: SavedDestinationItem[], userId?: string | null): void {
    try {
      const key = this.getSavedKey(userId);
      localStorage.setItem(key, JSON.stringify(saved));
    } catch (e) {
      console.error('Failed to save wishlist to localStorage', e);
    }
  },

  getUser(userId?: string | null): UserProfile {
    try {
      const key = this.getUserKey(userId);
      const data = localStorage.getItem(key);
      if (!data) {
        this.saveUser(DEFAULT_USER, userId);
        return DEFAULT_USER;
      }
      return JSON.parse(data);
    } catch {
      return DEFAULT_USER;
    }
  },

  saveUser(user: UserProfile, userId?: string | null): void {
    try {
      const key = this.getUserKey(userId || user.id);
      localStorage.setItem(key, JSON.stringify(user));
    } catch (e) {
      console.error('Failed to save user profile to localStorage', e);
    }
  },

  resetAll(userId?: string | null): void {
    try {
      const tripsKey = this.getTripsKey(userId);
      const savedKey = this.getSavedKey(userId);
      const userKey = this.getUserKey(userId);
      localStorage.removeItem(tripsKey);
      localStorage.removeItem(savedKey);
      localStorage.removeItem(userKey);
    } catch (e) {
      console.error('Failed to clear storage', e);
    }
  }
};

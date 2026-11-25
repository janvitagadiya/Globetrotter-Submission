import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { storageService } from '../services/storageService';
import type { SavedDestinationItem } from '../types';
import { useAuth } from './AuthContext';

interface SavedContextType {
  savedItems: SavedDestinationItem[];
  isSaved: (cityId: string) => boolean;
  toggleSaved: (cityId: string) => void;
  savedCount: number;
}

const SavedContext = createContext<SavedContextType | undefined>(undefined);

export const SavedProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const prevUserIdRef = useRef<string | null>(userId);

  const [savedItems, setSavedItems] = useState<SavedDestinationItem[]>(() => {
    return storageService.getSaved(userId);
  });

  // When user changes (login, logout, account switch), clear and reload wishlist
  useEffect(() => {
    if (prevUserIdRef.current !== userId) {
      prevUserIdRef.current = userId;
      setSavedItems(storageService.getSaved(userId));
    }
  }, [userId]);

  // Persist wishlist changes to the active user's key
  useEffect(() => {
    if (prevUserIdRef.current === userId) {
      storageService.saveSaved(savedItems, userId);
    }
  }, [savedItems, userId]);

  const isSaved = (cityId: string): boolean => {
    return savedItems.some((item) => item.cityId === cityId);
  };

  const toggleSaved = (cityId: string) => {
    setSavedItems((prev) => {
      if (prev.some((item) => item.cityId === cityId)) {
        return prev.filter((item) => item.cityId !== cityId);
      } else {
        return [
          ...prev,
          {
            id: `save-${Date.now()}`,
            cityId,
            savedAt: new Date().toISOString()
          }
        ];
      }
    });
  };

  return (
    <SavedContext.Provider
      value={{
        savedItems,
        isSaved,
        toggleSaved,
        savedCount: savedItems.length
      }}
    >
      {children}
    </SavedContext.Provider>
  );
};

export const useSaved = (): SavedContextType => {
  const context = useContext(SavedContext);
  if (!context) {
    throw new Error('useSaved must be used within a SavedProvider');
  }
  return context;
};

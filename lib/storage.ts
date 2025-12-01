/**
 * LocalStorage utilities for PantryCoach
 * Handles saving and loading all app data from browser localStorage
 */

import { UserSettings, Meal, PantryItem } from '@/types';

const STORAGE_KEYS = {
  USER_SETTINGS: 'pantrycoach_user_settings',
  MEALS: 'pantrycoach_meals',
  PANTRY_ITEMS: 'pantrycoach_pantry_items',
} as const;

// Default user settings
const DEFAULT_USER_SETTINGS: UserSettings = {
  dailyCalorieGoal: 2000,
  dailyProteinGoal: 150,
  dailyCarbGoal: 200,
  dailyFatGoal: 65,
  streakCount: 0,
  lastGoalHitDate: null,
};

// Safe localStorage check (handles SSR)
const isLocalStorageAvailable = (): boolean => {
  if (typeof window === 'undefined') return false;
  try {
    localStorage.setItem('test', 'test');
    localStorage.removeItem('test');
    return true;
  } catch {
    return false;
  }
};

// User Settings
export const loadUserSettings = (): UserSettings => {
  if (!isLocalStorageAvailable()) return DEFAULT_USER_SETTINGS;

  const stored = localStorage.getItem(STORAGE_KEYS.USER_SETTINGS);
  if (!stored) return DEFAULT_USER_SETTINGS;

  try {
    return JSON.parse(stored);
  } catch {
    return DEFAULT_USER_SETTINGS;
  }
};

export const saveUserSettings = (settings: UserSettings): void => {
  if (!isLocalStorageAvailable()) return;
  localStorage.setItem(STORAGE_KEYS.USER_SETTINGS, JSON.stringify(settings));
};

// Meals
export const loadMeals = (): Meal[] => {
  if (!isLocalStorageAvailable()) return [];

  const stored = localStorage.getItem(STORAGE_KEYS.MEALS);
  if (!stored) return [];

  try {
    return JSON.parse(stored);
  } catch {
    return [];
  }
};

export const saveMeals = (meals: Meal[]): void => {
  if (!isLocalStorageAvailable()) return;
  localStorage.setItem(STORAGE_KEYS.MEALS, JSON.stringify(meals));
};

export const addMeal = (meal: Meal): void => {
  const meals = loadMeals();
  meals.push(meal);
  saveMeals(meals);
};

// Pantry Items
export const loadPantryItems = (): PantryItem[] => {
  if (!isLocalStorageAvailable()) return [];

  const stored = localStorage.getItem(STORAGE_KEYS.PANTRY_ITEMS);
  if (!stored) return [];

  try {
    return JSON.parse(stored);
  } catch {
    return [];
  }
};

export const savePantryItems = (items: PantryItem[]): void => {
  if (!isLocalStorageAvailable()) return;
  localStorage.setItem(STORAGE_KEYS.PANTRY_ITEMS, JSON.stringify(items));
};

export const addPantryItem = (item: PantryItem): void => {
  const items = loadPantryItems();
  items.push(item);
  savePantryItems(items);
};

export const updatePantryItem = (id: string, updates: Partial<PantryItem>): void => {
  const items = loadPantryItems();
  const index = items.findIndex(item => item.id === id);
  if (index !== -1) {
    items[index] = { ...items[index], ...updates };
    savePantryItems(items);
  }
};

export const deletePantryItem = (id: string): void => {
  const items = loadPantryItems();
  const filtered = items.filter(item => item.id !== id);
  savePantryItems(filtered);
};

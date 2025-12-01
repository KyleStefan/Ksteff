/**
 * Utility functions for PantryCoach
 * Date handling, calculations, and helper functions
 */

import { Meal, PantryItem, PantryItemStatus, DailyProgress } from '@/types';

/**
 * Get today's date in YYYY-MM-DD format
 */
export const getTodayDateString = (): string => {
  return new Date().toISOString().split('T')[0];
};

/**
 * Calculate days until a date
 */
export const daysUntil = (dateString: string): number => {
  const target = new Date(dateString);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  target.setHours(0, 0, 0, 0);
  const diffTime = target.getTime() - today.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

/**
 * Determine pantry item status based on days until expiry
 */
export const calculatePantryStatus = (daysUntilExpiry: number): PantryItemStatus => {
  if (daysUntilExpiry < 0) return 'expired';
  if (daysUntilExpiry <= 3) return 'expiring';
  return 'ok';
};

/**
 * Calculate expiry date from purchase date and days until expiry
 */
export const calculateExpiryDate = (purchaseDate: string, daysUntilExpiry: number): string => {
  const date = new Date(purchaseDate);
  date.setDate(date.getDate() + daysUntilExpiry);
  return date.toISOString().split('T')[0];
};

/**
 * Get all meals for today
 */
export const getTodaysMeals = (meals: Meal[]): Meal[] => {
  const today = getTodayDateString();
  return meals.filter(meal => meal.createdAt.startsWith(today));
};

/**
 * Calculate daily progress from today's meals
 */
export const calculateDailyProgress = (meals: Meal[]): DailyProgress => {
  const todaysMeals = getTodaysMeals(meals);

  return todaysMeals.reduce(
    (acc, meal) => ({
      totalCalories: acc.totalCalories + meal.calories,
      totalProtein: acc.totalProtein + meal.protein_g,
      totalCarbs: acc.totalCarbs + meal.carbs_g,
      totalFats: acc.totalFats + meal.fats_g,
    }),
    { totalCalories: 0, totalProtein: 0, totalCarbs: 0, totalFats: 0 }
  );
};

/**
 * Check if daily calorie goal was met (within 10% tolerance)
 */
export const isGoalMet = (consumed: number, goal: number): boolean => {
  const tolerance = 0.1;
  const lower = goal * (1 - tolerance);
  const upper = goal * (1 + tolerance);
  return consumed >= lower && consumed <= upper;
};

/**
 * Calculate consecutive day streak
 */
export const calculateStreak = (
  lastGoalHitDate: string | null,
  currentDate: string
): { isConsecutive: boolean; shouldResetStreak: boolean } => {
  if (!lastGoalHitDate) {
    return { isConsecutive: false, shouldResetStreak: false };
  }

  const last = new Date(lastGoalHitDate);
  const current = new Date(currentDate);

  // Calculate difference in days
  const diffTime = current.getTime() - last.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 1) {
    // Yesterday - consecutive
    return { isConsecutive: true, shouldResetStreak: false };
  } else if (diffDays > 1) {
    // Missed days - reset streak
    return { isConsecutive: false, shouldResetStreak: true };
  }

  // Same day - no change
  return { isConsecutive: false, shouldResetStreak: false };
};

/**
 * Get expiring soon items (expiring within 3 days)
 */
export const getExpiringSoonItems = (items: PantryItem[]): PantryItem[] => {
  return items
    .filter(item => {
      const days = daysUntil(item.expiryDate);
      return days >= 0 && days <= 3;
    })
    .sort((a, b) => daysUntil(a.expiryDate) - daysUntil(b.expiryDate))
    .slice(0, 3); // Top 3
};

/**
 * Generate a unique ID
 */
export const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Format a number to 1 decimal place
 */
export const formatNumber = (num: number): string => {
  return num.toFixed(1);
};

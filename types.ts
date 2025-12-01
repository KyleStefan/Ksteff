/**
 * Core data types for PantryCoach
 * These define the shape of all app data stored in localStorage
 */

export type UserSettings = {
  dailyCalorieGoal: number;
  dailyProteinGoal: number;
  dailyCarbGoal: number;
  dailyFatGoal: number;
  streakCount: number;
  lastGoalHitDate: string | null; // ISO date
};

export type Meal = {
  id: string;
  createdAt: string; // ISO
  description: string;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fats_g: number;
  healthScore: number; // 0–100
};

export type PantryItemStatus = 'ok' | 'expiring' | 'expired';

export type PantryItemCategory =
  | 'Meat'
  | 'Produce'
  | 'Snacks'
  | 'Dairy'
  | 'Grains'
  | 'Condiments'
  | 'Other';

export type PantryItem = {
  id: string;
  name: string;
  category: PantryItemCategory;
  quantity: string;
  purchaseDate: string; // ISO
  daysUntilExpiry: number;
  expiryDate: string; // ISO
  status: PantryItemStatus;
};

export type Recipe = {
  name: string;
  ingredients: string[];
  estimated_calories: number;
  protein_g: number;
  carbs_g: number;
  fats_g: number;
  steps: string[];
};

export type DailyProgress = {
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFats: number;
};

/**
 * Hook for managing meals with localStorage sync and streak tracking
 */

import { useState, useEffect } from 'react';
import { Meal } from '@/types';
import { loadMeals, saveMeals } from '@/lib/storage';
import {
  getTodayDateString,
  calculateDailyProgress,
  isGoalMet,
  calculateStreak,
} from '@/lib/utils';
import { useUserSettings } from './useUserSettings';

export const useMeals = () => {
  const [meals, setMeals] = useState<Meal[]>(() => loadMeals());
  const { settings, updateSettings } = useUserSettings();

  // Sync to localStorage whenever meals change
  useEffect(() => {
    saveMeals(meals);
  }, [meals]);

  const addMeal = (meal: Meal) => {
    setMeals(prev => [...prev, meal]);

    // Check if goal is met and update streak
    const updatedMeals = [...meals, meal];
    const progress = calculateDailyProgress(updatedMeals);
    const today = getTodayDateString();

    if (isGoalMet(progress.totalCalories, settings.dailyCalorieGoal)) {
      const streakInfo = calculateStreak(settings.lastGoalHitDate, today);

      if (streakInfo.isConsecutive) {
        updateSettings({
          streakCount: settings.streakCount + 1,
          lastGoalHitDate: today,
        });
      } else if (streakInfo.shouldResetStreak) {
        updateSettings({
          streakCount: 1,
          lastGoalHitDate: today,
        });
      } else if (!settings.lastGoalHitDate) {
        // First time hitting goal
        updateSettings({
          streakCount: 1,
          lastGoalHitDate: today,
        });
      }
    }
  };

  const dailyProgress = calculateDailyProgress(meals);

  return {
    meals,
    addMeal,
    dailyProgress,
  };
};

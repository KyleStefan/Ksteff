/**
 * Hook for managing user settings with localStorage sync
 */

import { useState, useEffect } from 'react';
import { UserSettings } from '@/types';
import { loadUserSettings, saveUserSettings } from '@/lib/storage';

export const useUserSettings = () => {
  const [settings, setSettings] = useState<UserSettings>(() => loadUserSettings());

  // Sync to localStorage whenever settings change
  useEffect(() => {
    saveUserSettings(settings);
  }, [settings]);

  const updateSettings = (updates: Partial<UserSettings>) => {
    setSettings(prev => ({ ...prev, ...updates }));
  };

  return {
    settings,
    updateSettings,
  };
};

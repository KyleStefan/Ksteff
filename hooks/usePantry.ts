/**
 * Hook for managing pantry items with localStorage sync
 */

import { useState, useEffect } from 'react';
import { PantryItem } from '@/types';
import {
  loadPantryItems,
  savePantryItems,
  deletePantryItem as deleteFromStorage,
} from '@/lib/storage';
import { daysUntil, calculatePantryStatus } from '@/lib/utils';

export const usePantry = () => {
  const [items, setItems] = useState<PantryItem[]>(() => loadPantryItems());

  // Sync to localStorage whenever items change
  useEffect(() => {
    savePantryItems(items);
  }, [items]);

  // Update item statuses based on current date
  const refreshItemStatuses = () => {
    setItems(prev =>
      prev.map(item => {
        const days = daysUntil(item.expiryDate);
        return {
          ...item,
          status: calculatePantryStatus(days),
        };
      })
    );
  };

  // Refresh statuses on mount and when items change
  useEffect(() => {
    refreshItemStatuses();
  }, []);

  const addItem = (item: PantryItem) => {
    setItems(prev => [...prev, item]);
  };

  const updateItem = (id: string, updates: Partial<PantryItem>) => {
    setItems(prev =>
      prev.map(item => (item.id === id ? { ...item, ...updates } : item))
    );
  };

  const deleteItem = (id: string) => {
    setItems(prev => prev.filter(item => item.id !== id));
    deleteFromStorage(id);
  };

  return {
    items,
    addItem,
    updateItem,
    deleteItem,
    refreshItemStatuses,
  };
};

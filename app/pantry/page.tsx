/**
 * Pantry Page - Manage pantry items with category grouping
 * Track expiry dates and view items by category
 */

'use client';

import { useState } from 'react';
import { usePantry } from '@/hooks/usePantry';
import Card from '@/components/Card';
import Button from '@/components/Button';
import {
  PantryItem,
  PantryItemCategory,
  PantryItemStatus,
} from '@/types';
import {
  generateId,
  calculateExpiryDate,
  daysUntil,
  calculatePantryStatus,
  getTodayDateString,
} from '@/lib/utils';

const CATEGORIES: PantryItemCategory[] = [
  'Meat',
  'Produce',
  'Dairy',
  'Grains',
  'Snacks',
  'Condiments',
  'Other',
];

export default function PantryPage() {
  const { items, addItem, deleteItem } = usePantry();
  const [showAddForm, setShowAddForm] = useState(false);
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
    new Set(CATEGORIES)
  );

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    category: 'Other' as PantryItemCategory,
    quantity: '',
    purchaseDate: getTodayDateString(),
    daysUntilExpiry: 7,
  });
  const [itemPhoto, setItemPhoto] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const toggleCategory = (category: string) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(category)) {
      newExpanded.delete(category);
    } else {
      newExpanded.add(category);
    }
    setExpandedCategories(newExpanded);
  };

  const handlePhotoCapture = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = async () => {
      const imageData = reader.result as string;
      setItemPhoto(imageData);

      // Analyze the photo with AI
      setIsAnalyzing(true);
      try {
        const response = await fetch('/api/analyzePantryItem', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ image: imageData }),
        });

        const data = await response.json();

        // Auto-fill the form with AI results
        setFormData({
          name: data.name || '',
          category: data.category || 'Other',
          quantity: data.quantity || '',
          purchaseDate: getTodayDateString(),
          daysUntilExpiry: data.daysUntilExpiry || 7,
        });
      } catch (error) {
        console.error('Error analyzing pantry item:', error);
        alert('Failed to analyze image. Please fill in manually.');
      } finally {
        setIsAnalyzing(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const expiryDate = calculateExpiryDate(
      formData.purchaseDate,
      formData.daysUntilExpiry
    );

    const newItem: PantryItem = {
      id: generateId(),
      name: formData.name,
      category: formData.category,
      quantity: formData.quantity,
      purchaseDate: formData.purchaseDate,
      daysUntilExpiry: formData.daysUntilExpiry,
      expiryDate,
      status: calculatePantryStatus(daysUntil(expiryDate)),
    };

    addItem(newItem);
    setShowAddForm(false);
    setItemPhoto(null);
    setFormData({
      name: '',
      category: 'Other',
      quantity: '',
      purchaseDate: getTodayDateString(),
      daysUntilExpiry: 7,
    });
  };

  // Group items by category
  const itemsByCategory = items.reduce((acc, item) => {
    if (!acc[item.category]) {
      acc[item.category] = [];
    }
    acc[item.category].push(item);
    return acc;
  }, {} as Record<PantryItemCategory, PantryItem[]>);

  const getStatusColor = (status: PantryItemStatus) => {
    switch (status) {
      case 'ok':
        return 'bg-primary-100 text-primary-700 border-primary-300';
      case 'expiring':
        return 'bg-accent-100 text-accent-700 border-accent-300 pulse-glow';
      case 'expired':
        return 'bg-red-100 text-red-700 border-red-300';
    }
  };

  const getStatusText = (status: PantryItemStatus, days: number) => {
    if (status === 'expired') return 'Expired';
    if (days === 0) return 'Expires today';
    if (days === 1) return 'Expires tomorrow';
    return `${days} days left`;
  };

  return (
    <div className="mx-auto max-w-md space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-800">My Pantry</h1>
          <p className="mt-1 text-sm text-neutral-600">
            {items.length} item{items.length !== 1 ? 's' : ''} in pantry
          </p>
        </div>
        <Button
          variant="primary"
          size="sm"
          onClick={() => setShowAddForm(!showAddForm)}
        >
          {showAddForm ? '✕' : '+ Add'}
        </Button>
      </div>

      {/* Add Item Form */}
      {showAddForm && (
        <Card className="bg-gradient-to-br from-white to-secondary-50/30">
          <h2 className="mb-4 text-lg font-semibold text-neutral-700">
            Add Pantry Item
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Camera Button */}
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-secondary-300 bg-secondary-50/50 p-8 transition-colors hover:border-secondary-500 hover:bg-secondary-100/50">
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handlePhotoCapture}
                className="hidden"
              />
              <span className="text-5xl">📸</span>
              <span className="mt-3 text-base font-medium text-secondary-700">
                {isAnalyzing ? 'Analyzing Photo...' : 'Take Photo to Auto-Fill'}
              </span>
              <span className="mt-1 text-xs text-neutral-500">
                AI will detect item, category & expiry
              </span>
            </label>

            {/* Photo Preview */}
            {itemPhoto && (
              <div className="relative">
                <img
                  src={itemPhoto}
                  alt="Pantry Item"
                  className="h-32 w-full rounded-xl object-cover"
                />
                <button
                  type="button"
                  onClick={() => {
                    setItemPhoto(null);
                    setFormData({
                      name: '',
                      category: 'Other',
                      quantity: '',
                      purchaseDate: getTodayDateString(),
                      daysUntilExpiry: 7,
                    });
                  }}
                  className="absolute right-2 top-2 rounded-full bg-red-500 px-2 py-1 text-xs font-semibold text-white shadow-lg hover:bg-red-600"
                >
                  ✕ Clear
                </button>
              </div>
            )}

            {isAnalyzing && (
              <div className="text-center text-sm text-secondary-600">
                🤖 AI is analyzing your photo...
              </div>
            )}

            <div className="h-px bg-neutral-200"></div>

            <div>
              <label className="mb-1 block text-sm font-medium text-neutral-700">
                Item Name {itemPhoto && <span className="text-xs text-secondary-600">(auto-filled)</span>}
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                placeholder="e.g., Chicken breast"
                className="w-full rounded-lg border-2 border-neutral-200 p-3 focus:border-secondary-500 focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-neutral-700">
                Category
              </label>
              <select
                value={formData.category}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    category: e.target.value as PantryItemCategory,
                  })
                }
                className="w-full rounded-lg border-2 border-neutral-200 p-3 focus:border-secondary-500 focus:outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-neutral-700">
                Quantity
              </label>
              <input
                type="text"
                value={formData.quantity}
                onChange={(e) =>
                  setFormData({ ...formData, quantity: e.target.value })
                }
                placeholder="e.g., 1 lb, 4 cups, 2 packages"
                className="w-full rounded-lg border-2 border-neutral-200 p-3 focus:border-secondary-500 focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-neutral-700">
                Purchase Date
              </label>
              <input
                type="date"
                value={formData.purchaseDate}
                onChange={(e) =>
                  setFormData({ ...formData, purchaseDate: e.target.value })
                }
                className="w-full rounded-lg border-2 border-neutral-200 p-3 focus:border-secondary-500 focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-neutral-700">
                Typically expires in (days)
              </label>
              <input
                type="number"
                value={formData.daysUntilExpiry}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    daysUntilExpiry: parseInt(e.target.value) || 0,
                  })
                }
                min="1"
                className="w-full rounded-lg border-2 border-neutral-200 p-3 focus:border-secondary-500 focus:outline-none"
                required
              />
            </div>

            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                fullWidth
                onClick={() => setShowAddForm(false)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" fullWidth>
                Add Item
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Pantry Items by Category */}
      {items.length === 0 ? (
        <Card className="py-12 text-center">
          <div className="mb-3 text-5xl">🥫</div>
          <div className="text-neutral-600">Your pantry is empty</div>
          <div className="mt-2 text-sm text-neutral-500">
            Add your first item to get started!
          </div>
        </Card>
      ) : (
        <div className="space-y-3">
          {CATEGORIES.map((category) => {
            const categoryItems = itemsByCategory[category] || [];
            if (categoryItems.length === 0) return null;

            const isExpanded = expandedCategories.has(category);

            return (
              <Card key={category} className="overflow-hidden p-0">
                <button
                  onClick={() => toggleCategory(category)}
                  className="flex w-full items-center justify-between p-5 text-left transition-colors hover:bg-neutral-50"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">
                      {category === 'Meat' && '🥩'}
                      {category === 'Produce' && '🥬'}
                      {category === 'Dairy' && '🥛'}
                      {category === 'Grains' && '🌾'}
                      {category === 'Snacks' && '🍿'}
                      {category === 'Condiments' && '🧂'}
                      {category === 'Other' && '📦'}
                    </span>
                    <div>
                      <div className="font-semibold text-neutral-800">
                        {category}
                      </div>
                      <div className="text-sm text-neutral-500">
                        {categoryItems.length} item
                        {categoryItems.length !== 1 ? 's' : ''}
                      </div>
                    </div>
                  </div>
                  <span className="text-neutral-400">
                    {isExpanded ? '▼' : '▶'}
                  </span>
                </button>

                {isExpanded && (
                  <div className="space-y-2 border-t border-neutral-100 p-3">
                    {categoryItems.map((item) => {
                      const days = daysUntil(item.expiryDate);
                      return (
                        <div
                          key={item.id}
                          className={`rounded-lg border-2 p-3 ${getStatusColor(
                            item.status
                          )}`}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="font-medium">{item.name}</div>
                              <div className="text-sm opacity-80">
                                {item.quantity}
                              </div>
                            </div>
                            <button
                              onClick={() => deleteItem(item.id)}
                              className="ml-2 text-sm opacity-60 hover:opacity-100"
                              title="Delete item"
                            >
                              🗑️
                            </button>
                          </div>
                          <div className="mt-2 text-sm font-semibold">
                            {getStatusText(item.status, days)}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

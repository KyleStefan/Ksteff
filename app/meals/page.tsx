/**
 * Meals Page - Log meals with voice input and AI analysis
 * Shows today's meals and allows adding new meals
 */

'use client';

import { Suspense, useState, useEffect } from 'react';
import { useUserSettings } from '@/hooks/useUserSettings';
import { useMeals } from '@/hooks/useMeals';
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';
import Card from '@/components/Card';
import Button from '@/components/Button';
import { getTodaysMeals, generateId } from '@/lib/utils';
import { Meal } from '@/types';
import { useSearchParams } from 'next/navigation';

function MealsContent() {
  const { settings } = useUserSettings();
  const { meals, addMeal, dailyProgress } = useMeals();
  const {
    isListening,
    transcript,
    isSupported,
    startListening,
    stopListening,
    resetTranscript,
  } = useSpeechRecognition();

  const [description, setDescription] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzedMeal, setAnalyzedMeal] = useState<Omit<Meal, 'id' | 'createdAt'> | null>(null);
  const [showRecipes, setShowRecipes] = useState(false);
  const [recipes, setRecipes] = useState<any[]>([]);
  const [isLoadingRecipes, setIsLoadingRecipes] = useState(false);
  const [mealPhoto, setMealPhoto] = useState<string | null>(null);

  const searchParams = useSearchParams();
  const action = searchParams.get('action');

  const todaysMeals = getTodaysMeals(meals);

  // Handle voice transcript
  useEffect(() => {
    if (transcript) {
      setDescription(transcript);
    }
  }, [transcript]);

  // Check if we should show recipes on load
  useEffect(() => {
    if (action === 'recipe') {
      handleSuggestRecipes();
    }
  }, [action]);

  const handleVoiceToggle = () => {
    if (isListening) {
      stopListening();
    } else {
      resetTranscript();
      startListening();
    }
  };

  const handlePhotoCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setMealPhoto(reader.result as string);
      setDescription('Photo of meal');
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyzeMeal = async () => {
    if (!description.trim() && !mealPhoto) return;

    setIsAnalyzing(true);
    try {
      const response = await fetch('/api/analyzeMeal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          description: mealPhoto ? 'Photo of meal' : description,
          image: mealPhoto,
          userSettings: settings
        }),
      });

      const data = await response.json();
      setAnalyzedMeal({
        description: data.description || description,
        ...data,
      });
    } catch (error) {
      console.error('Error analyzing meal:', error);
      alert('Failed to analyze meal. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSaveMeal = () => {
    if (!analyzedMeal) return;

    const newMeal: Meal = {
      id: generateId(),
      createdAt: new Date().toISOString(),
      ...analyzedMeal,
    };

    addMeal(newMeal);
    setDescription('');
    setAnalyzedMeal(null);
    setMealPhoto(null);
    resetTranscript();
  };

  const handleSuggestRecipes = async () => {
    setShowRecipes(true);
    setIsLoadingRecipes(true);

    try {
      const response = await fetch('/api/suggestRecipe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userSettings: settings }),
      });

      const data = await response.json();
      setRecipes(data.recipes || []);
    } catch (error) {
      console.error('Error getting recipes:', error);
      alert('Failed to get recipe suggestions. Please try again.');
    } finally {
      setIsLoadingRecipes(false);
    }
  };

  if (showRecipes) {
    return (
      <div className="mx-auto max-w-md space-y-6 p-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-neutral-800">
            Recipe Suggestions
          </h1>
          <button
            onClick={() => setShowRecipes(false)}
            className="text-neutral-600 hover:text-neutral-800"
          >
            ✕
          </button>
        </div>

        {isLoadingRecipes ? (
          <Card>
            <div className="py-8 text-center text-neutral-600">
              Finding recipes based on your pantry...
            </div>
          </Card>
        ) : recipes.length > 0 ? (
          <div className="space-y-4">
            {recipes.map((recipe, index) => (
              <Card key={index} className="space-y-3">
                <h3 className="text-xl font-bold text-neutral-800">
                  {recipe.name}
                </h3>
                <div className="flex gap-4 text-sm text-neutral-600">
                  <span>🔥 {recipe.estimated_calories} kcal</span>
                  <span>🥩 {recipe.protein_g}g protein</span>
                </div>
                <div>
                  <div className="mb-2 font-semibold text-neutral-700">
                    Ingredients:
                  </div>
                  <ul className="list-inside list-disc space-y-1 text-sm text-neutral-600">
                    {recipe.ingredients.map((ing: string, i: number) => (
                      <li key={i}>{ing}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <div className="mb-2 font-semibold text-neutral-700">
                    Steps:
                  </div>
                  <ol className="list-inside list-decimal space-y-1 text-sm text-neutral-600">
                    {recipe.steps.map((step: string, i: number) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ol>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <div className="py-8 text-center text-neutral-600">
              No recipes found. Add items to your pantry first!
            </div>
          </Card>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md space-y-6 p-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-neutral-800">Meals</h1>
        <p className="mt-1 text-sm text-neutral-600">
          Today: {dailyProgress.totalCalories.toFixed(0)} kcal •{' '}
          {dailyProgress.totalProtein.toFixed(0)}g protein
        </p>
      </div>

      {/* Log New Meal */}
      <Card className="space-y-4 bg-gradient-to-br from-white to-primary-50/30">
        <h2 className="text-lg font-semibold text-neutral-700">Log New Meal</h2>

        {/* Camera Button - Primary Action */}
        <div className="grid grid-cols-2 gap-3">
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-primary-300 bg-primary-50/50 p-6 transition-colors hover:border-primary-500 hover:bg-primary-100/50">
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handlePhotoCapture}
              className="hidden"
            />
            <span className="text-4xl">📸</span>
            <span className="mt-2 text-sm font-medium text-primary-700">
              Take Photo
            </span>
          </label>

          {isSupported && (
            <button
              onClick={handleVoiceToggle}
              className={`flex flex-col items-center justify-center rounded-xl border-2 p-6 transition-colors ${
                isListening
                  ? 'border-red-500 bg-red-50 text-red-700'
                  : 'border-secondary-300 bg-secondary-50/50 text-secondary-700 hover:border-secondary-500 hover:bg-secondary-100/50'
              }`}
            >
              <span className="text-4xl">{isListening ? '⏹' : '🎤'}</span>
              <span className="mt-2 text-sm font-medium">
                {isListening ? 'Stop' : 'Voice Input'}
              </span>
            </button>
          )}
        </div>

        {/* Photo Preview */}
        {mealPhoto && (
          <div className="relative">
            <img
              src={mealPhoto}
              alt="Meal"
              className="h-48 w-full rounded-xl object-cover"
            />
            <button
              onClick={() => setMealPhoto(null)}
              className="absolute right-2 top-2 rounded-full bg-red-500 px-3 py-1 text-sm font-semibold text-white shadow-lg hover:bg-red-600"
            >
              ✕ Remove
            </button>
          </div>
        )}

        {/* Text Input - Optional */}
        {!mealPhoto && (
          <div className="relative">
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Or describe your meal... (e.g., grilled chicken breast with broccoli and rice)"
              className="w-full rounded-xl border-2 border-neutral-200 p-4 focus:border-primary-500 focus:outline-none"
              rows={3}
            />
          </div>
        )}

        {isListening && (
          <div className="text-center text-sm text-primary-600">
            🎤 Listening...
          </div>
        )}

        <Button
          variant="primary"
          size="lg"
          fullWidth
          onClick={handleAnalyzeMeal}
          disabled={(!description.trim() && !mealPhoto) || isAnalyzing}
        >
          {isAnalyzing ? 'Analyzing Photo...' : mealPhoto ? '🔍 Analyze Photo' : '🔍 Analyze Meal'}
        </Button>
      </Card>

      {/* Analyzed Meal Result */}
      {analyzedMeal && (
        <Card className="space-y-4 border-2 border-primary-300 bg-gradient-to-br from-white to-primary-100/50">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-neutral-700">
              Analysis Result
            </h2>
            <button
              onClick={() => setAnalyzedMeal(null)}
              className="text-neutral-500 hover:text-neutral-700"
            >
              ✕
            </button>
          </div>

          <div className="space-y-3">
            <div className="rounded-lg bg-white p-4">
              <div className="mb-2 text-3xl font-bold text-neutral-800">
                {analyzedMeal.calories} kcal
              </div>
              <div className="grid grid-cols-3 gap-2 text-sm">
                <div>
                  <div className="text-neutral-500">Protein</div>
                  <div className="font-semibold text-neutral-700">
                    {analyzedMeal.protein_g}g
                  </div>
                </div>
                <div>
                  <div className="text-neutral-500">Carbs</div>
                  <div className="font-semibold text-neutral-700">
                    {analyzedMeal.carbs_g}g
                  </div>
                </div>
                <div>
                  <div className="text-neutral-500">Fats</div>
                  <div className="font-semibold text-neutral-700">
                    {analyzedMeal.fats_g}g
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-lg bg-white p-4">
              <div className="flex items-center justify-between">
                <span className="text-neutral-600">Health Score</span>
                <span className="text-2xl font-bold text-primary-600">
                  {analyzedMeal.healthScore}/100
                </span>
              </div>
            </div>
          </div>

          <Button variant="primary" size="lg" fullWidth onClick={handleSaveMeal}>
            ✓ Save Meal
          </Button>
        </Card>
      )}

      {/* Recipe Suggestion Button */}
      <Button
        variant="outline"
        size="lg"
        fullWidth
        onClick={handleSuggestRecipes}
      >
        🎯 Get Recipe Suggestions
      </Button>

      {/* Today's Meals */}
      {todaysMeals.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-neutral-700">
            Today's Meals
          </h2>
          {todaysMeals.map((meal) => (
            <Card key={meal.id} className="space-y-2">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="font-medium text-neutral-800">
                    {meal.description}
                  </div>
                  <div className="mt-1 text-sm text-neutral-500">
                    {new Date(meal.createdAt).toLocaleTimeString('en-US', {
                      hour: 'numeric',
                      minute: '2-digit',
                    })}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-neutral-800">
                    {meal.calories} kcal
                  </div>
                  <div className="text-xs text-neutral-500">
                    Health: {meal.healthScore}/100
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 text-xs text-neutral-600">
                <div>P: {meal.protein_g}g</div>
                <div>C: {meal.carbs_g}g</div>
                <div>F: {meal.fats_g}g</div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export default function MealsPage() {
  return (
    <Suspense fallback={<div className="p-6">Loading...</div>}>
      <MealsContent />
    </Suspense>
  );
}

/**
 * Home Dashboard - Main landing page
 * Shows daily calorie progress, macros, streaks, and expiring items
 */

'use client';

import { useUserSettings } from '@/hooks/useUserSettings';
import { useMeals } from '@/hooks/useMeals';
import { usePantry } from '@/hooks/usePantry';
import CalorieCircle from '@/components/CalorieCircle';
import ProgressBar from '@/components/ProgressBar';
import Card from '@/components/Card';
import Button from '@/components/Button';
import { getExpiringSoonItems, daysUntil } from '@/lib/utils';
import { useRouter } from 'next/navigation';

export default function Home() {
  const { settings } = useUserSettings();
  const { dailyProgress } = useMeals();
  const { items } = usePantry();
  const router = useRouter();

  const expiringItems = getExpiringSoonItems(items);

  return (
    <div className="mx-auto max-w-md space-y-6 p-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-neutral-800">PantryCoach</h1>
        <p className="mt-1 text-sm text-neutral-600">
          Your wellness companion
        </p>
      </div>

      {/* Calorie Progress Circle */}
      <Card className="flex flex-col items-center bg-gradient-to-br from-white to-primary-50/30">
        <h2 className="mb-4 text-lg font-semibold text-neutral-700">
          Today's Progress
        </h2>
        <CalorieCircle
          consumed={dailyProgress.totalCalories}
          goal={settings.dailyCalorieGoal}
        />
      </Card>

      {/* Macro Summary */}
      <Card className="space-y-4">
        <h2 className="text-lg font-semibold text-neutral-700">Macros</h2>
        <ProgressBar
          label="Protein"
          consumed={dailyProgress.totalProtein}
          goal={settings.dailyProteinGoal}
          unit="g"
          color="#3b82f6"
        />
        <ProgressBar
          label="Carbs"
          consumed={dailyProgress.totalCarbs}
          goal={settings.dailyCarbGoal}
          unit="g"
          color="#22c55e"
        />
        <ProgressBar
          label="Fats"
          consumed={dailyProgress.totalFats}
          goal={settings.dailyFatGoal}
          unit="g"
          color="#f59e0b"
        />
      </Card>

      {/* Streak Card */}
      {settings.streakCount > 0 && (
        <Card className="bg-gradient-to-br from-accent-50 to-accent-100">
          <div className="flex items-center gap-3">
            <div className="text-4xl">🔥</div>
            <div>
              <div className="text-2xl font-bold text-neutral-800">
                {settings.streakCount}-day streak
              </div>
              <div className="text-sm text-neutral-600">
                Keep hitting your calorie goal!
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Expiring Soon Section */}
      {expiringItems.length > 0 && (
        <Card className="border-2 border-accent-200 bg-gradient-to-br from-white to-accent-50/30">
          <h2 className="mb-3 text-lg font-semibold text-neutral-700">
            ⏰ Expiring Soon
          </h2>
          <div className="space-y-2">
            {expiringItems.map((item) => {
              const days = daysUntil(item.expiryDate);
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-lg bg-white p-3 pulse-glow"
                >
                  <div>
                    <div className="font-medium text-neutral-800">
                      {item.name}
                    </div>
                    <div className="text-xs text-neutral-500">
                      {item.category}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold text-accent-600">
                      {days === 0 ? 'Today' : `${days} day${days !== 1 ? 's' : ''}`}
                    </div>
                    <div className="text-xs text-neutral-500">
                      until expiry
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Quick Actions */}
      <Card className="space-y-3">
        <h2 className="text-lg font-semibold text-neutral-700">Quick Actions</h2>
        <div className="grid grid-cols-1 gap-3">
          <Button
            variant="primary"
            size="lg"
            fullWidth
            onClick={() => router.push('/meals')}
          >
            🍽️ Log Meal
          </Button>
          <Button
            variant="secondary"
            size="lg"
            fullWidth
            onClick={() => router.push('/pantry')}
          >
            🥫 View Pantry
          </Button>
          <Button
            variant="outline"
            size="lg"
            fullWidth
            onClick={() => router.push('/meals?action=recipe')}
          >
            🎯 Suggest Recipe
          </Button>
        </div>
      </Card>

      {/* Motivational Message */}
      {dailyProgress.totalCalories > 0 && (
        <div className="text-center text-sm text-neutral-600">
          {dailyProgress.totalProtein >= settings.dailyProteinGoal && (
            <p>Nice work hitting your protein today! 👏</p>
          )}
          {dailyProgress.totalCalories >= settings.dailyCalorieGoal * 0.9 && (
            <p>You're almost at your calorie goal! Keep going! 💪</p>
          )}
        </div>
      )}
    </div>
  );
}

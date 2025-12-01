/**
 * Animated calorie progress circle component
 * Shows consumed vs goal calories with smooth fill animation
 */

'use client';

import { useEffect, useState } from 'react';

interface CalorieCircleProps {
  consumed: number;
  goal: number;
}

export default function CalorieCircle({ consumed, goal }: CalorieCircleProps) {
  const [animatedValue, setAnimatedValue] = useState(0);
  const percentage = Math.min((consumed / goal) * 100, 100);
  const isOverGoal = consumed > goal;

  // Animate the value on mount and when consumed changes
  useEffect(() => {
    const timeout = setTimeout(() => {
      setAnimatedValue(consumed);
    }, 100);
    return () => clearTimeout(timeout);
  }, [consumed]);

  // SVG circle parameters
  const size = 220;
  const strokeWidth = 16;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center">
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#e5e7eb"
          strokeWidth={strokeWidth}
        />
        {/* Progress circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={isOverGoal ? '#fbbf24' : '#22c55e'}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-1000 ease-out"
        />
      </svg>

      {/* Center text */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className="text-4xl font-bold text-neutral-800">
          {Math.round(animatedValue)}
        </div>
        <div className="text-sm text-neutral-500">/ {goal} kcal</div>
        <div className="mt-2 text-xs font-medium text-neutral-600">
          {percentage.toFixed(0)}% of goal
        </div>
      </div>
    </div>
  );
}

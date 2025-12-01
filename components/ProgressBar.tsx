/**
 * Horizontal progress bar for macros
 * Shows consumed vs goal with smooth animation
 */

'use client';

interface ProgressBarProps {
  label: string;
  consumed: number;
  goal: number;
  unit: string;
  color: string;
}

export default function ProgressBar({
  label,
  consumed,
  goal,
  unit,
  color,
}: ProgressBarProps) {
  const percentage = Math.min((consumed / goal) * 100, 100);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-neutral-700">{label}</span>
        <span className="text-neutral-600">
          {consumed.toFixed(0)} / {goal}{unit}
        </span>
      </div>
      <div className="h-3 w-full overflow-hidden rounded-full bg-neutral-200">
        <div
          className="h-full rounded-full transition-all duration-700 ease-out"
          style={{
            width: `${percentage}%`,
            backgroundColor: color,
          }}
        />
      </div>
    </div>
  );
}

import { motion } from 'framer-motion';
import { DURATION, EASING } from './constants';

/**
 * ProgressFill - Animated progress bar or circular ring
 * 
 * @param {number} value - Current value
 * @param {number} max - Maximum value (default: 100)
 * @param {string} variant - 'bar' or 'ring' (default: 'bar')
 * @param {string} color - Progress color (default: accent)
 * @param {number} size - Size for ring variant (default: 120)
 * @param {number} strokeWidth - Ring thickness (default: 8)
 * @param {string} label - Optional label inside ring
 * @param {boolean} showPercentage - Show percentage text (default: false)
 * @param {string} className - Additional classes
 */
export default function ProgressFill({
  value = 0,
  max = 100,
  variant = 'bar',
  color = 'var(--accent)',
  size = 120,
  strokeWidth = 8,
  label = '',
  showPercentage = false,
  className = '',
}) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);

  if (variant === 'ring') {
    return <CircularProgress {...{ size, strokeWidth, percentage, color, label, showPercentage, className }} />;
  }

  return <LinearProgress {...{ percentage, color, showPercentage, className }} />;
}

// Linear progress bar
function LinearProgress({ percentage, color, showPercentage, className }) {
  return (
    <div className={`relative w-full ${className}`}>
      <div
        className="h-2 w-full overflow-hidden rounded-full"
        style={{ background: 'var(--surface-2)' }}
      >
        <motion.div
          className="h-full rounded-full"
          style={{ background: color }}
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{
            duration: DURATION.slow * 2,
            ease: EASING.smooth,
            delay: 0.2,
          }}
        />
      </div>
      {showPercentage && (
        <span
          className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-full pl-3 text-sm font-medium"
          style={{ color: 'var(--text)' }}
        >
          {Math.round(percentage)}%
        </span>
      )}
    </div>
  );
}

// Circular progress ring
function CircularProgress({ size, strokeWidth, percentage, color, label, showPercentage, className }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div className={`relative inline-flex items-center justify-center ${className}`} style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        className="transform -rotate-90"
      >
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="var(--surface-2)"
          strokeWidth={strokeWidth}
          fill="none"
        />

        {/* Progress circle */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{
            duration: DURATION.slow * 2,
            ease: EASING.smooth,
            delay: 0.3,
          }}
        />
      </svg>

      {/* Center content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        {showPercentage && (
          <span className="text-2xl font-bold" style={{ color: 'var(--text)' }}>
            {Math.round(percentage)}%
          </span>
        )}
        {label && (
          <span className="text-xs" style={{ color: 'var(--muted)' }}>
            {label}
          </span>
        )}
      </div>
    </div>
  );
}

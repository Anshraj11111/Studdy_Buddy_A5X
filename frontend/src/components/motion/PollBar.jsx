import { motion, useMotionValue, useTransform, animate } from 'framer-motion';
import { useEffect, useState } from 'react';

const AnimatedPercentage = ({ value, duration = 0.8 }) => {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const controls = animate(0, value, {
      duration,
      ease: 'easeOut',
      onUpdate: (v) => setDisplayValue(Math.round(v))
    });

    return controls.stop;
  }, [value, duration]);

  return <span>{displayValue}%</span>;
};

export const PollBar = ({ 
  option, 
  percentage = 0, 
  isSelected = false,
  votes = 0,
  color = 'indigo'
}) => {
  const colorClasses = {
    indigo: 'bg-indigo-500',
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    amber: 'bg-amber-500',
    red: 'bg-red-500',
    purple: 'bg-purple-500'
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-gray-900 dark:text-gray-100">
          {option}
          {isSelected && (
            <motion.span 
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="ml-2 inline-block w-1.5 h-1.5 rounded-full bg-indigo-500"
            />
          )}
        </span>
        <span className="text-gray-600 dark:text-gray-400 font-semibold">
          <AnimatedPercentage value={percentage} />
        </span>
      </div>
      
      <div className="relative h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ 
            duration: 0.8, 
            ease: [0.34, 1.56, 0.64, 1] // Spring easing
          }}
          className={`h-full ${colorClasses[color] || colorClasses.indigo} rounded-full`}
        />
      </div>
      
      <div className="text-xs text-gray-500 dark:text-gray-500">
        {votes} {votes === 1 ? 'vote' : 'votes'}
      </div>
    </div>
  );
};

export const PollOption = ({ 
  option, 
  percentage = 0,
  isVoted = false,
  isSelected = false,
  onVote,
  disabled = false 
}) => {
  if (isVoted) {
    return <PollBar option={option} percentage={percentage} isSelected={isSelected} />;
  }

  return (
    <motion.button
      onClick={onVote}
      disabled={disabled}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className="w-full text-left p-4 rounded-lg border-2 border-gray-200 dark:border-gray-700 
                 hover:border-indigo-500 dark:hover:border-indigo-500
                 transition-colors duration-200
                 disabled:opacity-50 disabled:cursor-not-allowed
                 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2
                 dark:focus:ring-offset-gray-900"
    >
      <span className="font-medium text-gray-900 dark:text-gray-100">{option}</span>
    </motion.button>
  );
};

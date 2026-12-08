import { motion } from 'framer-motion';
import { Zap, Flame } from 'lucide-react';
import { useEffect, useState } from 'react';

// Animated counter
const AnimatedNumber = ({ value }) => {
  const [displayValue, setDisplayValue] = useState(value);

  useEffect(() => {
    if (value === displayValue) return;

    const duration = 500;
    const steps = 20;
    const increment = (value - displayValue) / steps;
    let current = displayValue;
    let step = 0;

    const timer = setInterval(() => {
      step++;
      current += increment;
      
      if (step >= steps) {
        setDisplayValue(value);
        clearInterval(timer);
      } else {
        setDisplayValue(Math.round(current));
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, [value, displayValue]);

  return <span>{displayValue.toLocaleString()}</span>;
};

export const XPChip = ({ xp = 0, streak = 0, className = '' }) => {
  const [prevXP, setPrevXP] = useState(xp);
  const [shouldAnimate, setShouldAnimate] = useState(false);

  useEffect(() => {
    if (xp !== prevXP && xp > prevXP) {
      setShouldAnimate(true);
      setTimeout(() => setShouldAnimate(false), 600);
    }
    setPrevXP(xp);
  }, [xp, prevXP]);

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {/* XP Display */}
      <motion.div
        animate={shouldAnimate ? {
          scale: [1, 1.15, 1],
          rotate: [0, 5, -5, 0]
        } : {}}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="flex items-center gap-1.5 bg-amber-100 dark:bg-amber-900/30 
                   text-amber-700 dark:text-amber-400 px-2.5 py-1 rounded-full text-sm font-semibold"
      >
        <Zap className="w-3.5 h-3.5 fill-current" />
        <AnimatedNumber value={xp} />
      </motion.div>

      {/* Streak Display */}
      {streak > 0 && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="flex items-center gap-1 bg-orange-100 dark:bg-orange-900/30 
                     text-orange-700 dark:text-orange-400 px-2.5 py-1 rounded-full text-sm font-semibold"
        >
          <Flame className="w-3.5 h-3.5 fill-current" />
          <span>{streak}</span>
        </motion.div>
      )}
    </div>
  );
};

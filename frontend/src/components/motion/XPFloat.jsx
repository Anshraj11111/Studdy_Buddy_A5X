import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap } from 'lucide-react';

export const XPFloat = ({ xp, position, onComplete }) => {
  if (!xp || xp <= 0) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ 
          opacity: 1,
          scale: 0.8,
          x: position?.x || 0,
          y: position?.y || 0
        }}
        animate={{ 
          opacity: [1, 1, 0],
          y: -60,
          scale: [0.8, 1.1, 1],
        }}
        exit={{ opacity: 0 }}
        transition={{ 
          duration: 0.9,
          times: [0, 0.3, 1],
          ease: 'easeOut'
        }}
        onAnimationComplete={onComplete}
        className="fixed pointer-events-none z-[9999] flex items-center gap-1.5 
                   bg-gradient-to-r from-amber-500 to-orange-500 
                   text-white px-3 py-1.5 rounded-full 
                   shadow-lg font-bold text-sm"
        style={{
          left: position?.x || '50%',
          top: position?.y || '50%',
          transform: 'translate(-50%, -50%)'
        }}
      >
        <Zap className="w-4 h-4 fill-current" />
        <span>+{xp} XP</span>
      </motion.div>
    </AnimatePresence>
  );
};

export const useXPFloat = () => {
  const [xpToShow, setXpToShow] = useState(null);

  const showXP = (xp, event) => {
    const rect = event?.target?.getBoundingClientRect?.();
    setXpToShow({
      xp,
      position: rect ? {
        x: rect.left + rect.width / 2,
        y: rect.top
      } : null
    });

    setTimeout(() => setXpToShow(null), 900);
  };

  const XPFloatComponent = xpToShow ? (
    <XPFloat 
      xp={xpToShow.xp} 
      position={xpToShow.position}
      onComplete={() => setXpToShow(null)}
    />
  ) : null;

  return { showXP, XPFloatComponent };
};

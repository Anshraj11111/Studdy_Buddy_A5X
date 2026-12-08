import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart } from 'lucide-react';

export const DoubleTapLike = ({ 
  children, 
  onDoubleTap,
  disabled = false 
}) => {
  const [showHeart, setShowHeart] = useState(false);
  const [tapPosition, setTapPosition] = useState({ x: 0, y: 0 });
  const lastTapRef = useRef(0);
  const tapTimeoutRef = useRef(null);

  const handleTap = (e) => {
    if (disabled) return;

    const now = Date.now();
    const timeSinceLastTap = now - lastTapRef.current;

    if (timeSinceLastTap < 300 && timeSinceLastTap > 0) {
      // Double tap detected
      clearTimeout(tapTimeoutRef.current);
      
      // Get tap position relative to container
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      setTapPosition({ x, y });
      setShowHeart(true);
      
      setTimeout(() => setShowHeart(false), 800);
      
      onDoubleTap?.();
      lastTapRef.current = 0;
    } else {
      lastTapRef.current = now;
      
      // Clear previous timeout
      clearTimeout(tapTimeoutRef.current);
      
      // Reset if no second tap within 300ms
      tapTimeoutRef.current = setTimeout(() => {
        lastTapRef.current = 0;
      }, 300);
    }
  };

  const handleKeyDown = (e) => {
    // Allow keyboard users to trigger with Enter/Space double press
    if (e.key === 'Enter' || e.key === ' ') {
      handleTap({
        currentTarget: e.currentTarget,
        clientX: e.currentTarget.offsetLeft + e.currentTarget.offsetWidth / 2,
        clientY: e.currentTarget.offsetTop + e.currentTarget.offsetHeight / 2
      });
    }
  };

  return (
    <div 
      className="relative select-none cursor-pointer"
      onClick={handleTap}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="button"
      aria-label="Double tap to like"
    >
      {children}
      
      <AnimatePresence>
        {showHeart && (
          <motion.div
            initial={{ 
              scale: 0,
              opacity: 1,
              x: tapPosition.x,
              y: tapPosition.y
            }}
            animate={{ 
              scale: [0, 1.2, 1],
              opacity: [1, 1, 0],
              y: tapPosition.y - 50
            }}
            exit={{ opacity: 0 }}
            transition={{ 
              duration: 0.8,
              times: [0, 0.4, 1],
              ease: [0.34, 1.56, 0.64, 1]
            }}
            className="absolute pointer-events-none z-50"
            style={{
              left: 0,
              top: 0,
              transform: 'translate(-50%, -50%)'
            }}
          >
            <Heart 
              className="w-20 h-20 text-red-500 fill-current drop-shadow-lg"
              strokeWidth={1.5}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart } from 'lucide-react';

// Sparkle particle component
const Sparkle = ({ index, color }) => {
  const angle = (index / 8) * Math.PI * 2;
  const distance = 40;
  const x = Math.cos(angle) * distance;
  const y = Math.sin(angle) * distance;
  
  return (
    <motion.div
      className="absolute"
      initial={{ 
        x: 0, 
        y: 0, 
        scale: 1, 
        opacity: 1 
      }}
      animate={{ 
        x: x,
        y: y,
        scale: 0,
        opacity: 0
      }}
      transition={{ 
        duration: 0.6,
        ease: 'easeOut'
      }}
      style={{
        width: '8px',
        height: '8px',
        borderRadius: '50%',
        backgroundColor: color,
        position: 'absolute',
        left: '50%',
        top: '50%',
        marginLeft: '-4px',
        marginTop: '-4px',
        pointerEvents: 'none'
      }}
    />
  );
};

// Rolling counter animation
const AnimatedCounter = ({ value }) => {
  return (
    <motion.span
      key={value}
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 20, opacity: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="inline-block"
    >
      {value}
    </motion.span>
  );
};

export const LikeButton = ({ 
  isLiked: initialLiked = false, 
  likeCount: initialCount = 0,
  onLike,
  size = 'md',
  showCount = true,
  disabled = false
}) => {
  const [isLiked, setIsLiked] = useState(initialLiked);
  const [likeCount, setLikeCount] = useState(initialCount);
  const [showSparkles, setShowSparkles] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  
  // Check for reduced motion preference
  const prefersReducedMotion = typeof window !== 'undefined' 
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches 
    : false;
  const liteMotion = typeof localStorage !== 'undefined' 
    ? localStorage.getItem('liteMotion') === 'true' 
    : false;
  const reducedEffects = prefersReducedMotion || liteMotion;

  useEffect(() => {
    setIsLiked(initialLiked);
    setLikeCount(initialCount);
  }, [initialLiked, initialCount]);

  const handleClick = async () => {
    if (disabled || isAnimating) return;

    const newLikedState = !isLiked;
    
    console.log('👆 Like button clicked!', { 
      newLikedState, 
      reducedEffects, 
      prefersReducedMotion,
      liteMotion 
    });
    
    // Optimistic update
    setIsLiked(newLikedState);
    setLikeCount(prev => newLikedState ? prev + 1 : prev - 1);

    if (newLikedState) {
      // Like animation
      setIsAnimating(true);
      
      console.log('💫 About to show sparkles...', { reducedEffects });
      
      if (!reducedEffects) {
        console.log('🎉 Showing sparkles NOW!');
        setShowSparkles(true);
        setTimeout(() => {
          console.log('✨ Hiding sparkles');
          setShowSparkles(false);
        }, 600);
      } else {
        console.log('⚠️ Sparkles disabled due to reduced motion');
      }
      
      setTimeout(() => setIsAnimating(false), 500);
    }

    // Call the API
    try {
      await onLike?.(newLikedState);
    } catch (error) {
      // Revert on error
      setIsLiked(!newLikedState);
      setLikeCount(prev => newLikedState ? prev - 1 : prev + 1);
      console.error('Like failed:', error);
    }
  };

  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12'
  };

  const sparkleColors = ['#6366f1', '#f59e0b', '#ec4899'];

  return (
    <div className="inline-flex items-center gap-2 relative" style={{ overflow: 'visible' }}>
      <motion.button
        onClick={handleClick}
        disabled={disabled}
        whileTap={{ scale: 0.9 }}
        animate={{
          scale: isAnimating ? [1, 1.4, 1] : 1,
          rotate: isAnimating ? [0, -10, 10, 0] : 0
        }}
        transition={{ 
          duration: 0.5,
          ease: 'easeOut'
        }}
        aria-pressed={isLiked}
        aria-label={isLiked ? 'Unlike' : 'Like'}
        className={`
          relative ${sizeClasses[size]} rounded-full 
          flex items-center justify-center
          transition-colors duration-200
          ${isLiked 
            ? 'bg-red-50 dark:bg-red-900/20 text-red-500' 
            : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
          }
          disabled:opacity-50 disabled:cursor-not-allowed
          focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900
          overflow-visible
        `}
      >
        <Heart 
          className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`}
          strokeWidth={2}
        />
        
        {/* Sparkle burst */}
        <AnimatePresence>
          {showSparkles && !reducedEffects && (
            <div className="absolute inset-0 z-50 pointer-events-none" style={{ overflow: 'visible' }}>
              {Array.from({ length: 8 }).map((_, i) => (
                <Sparkle 
                  key={`sparkle-${Date.now()}-${i}`}
                  index={i}
                  color={sparkleColors[i % sparkleColors.length]}
                />
              ))}
            </div>
          )}
        </AnimatePresence>
      </motion.button>

      {/* Rolling counter */}
      {showCount && likeCount > 0 && (
        <div className="text-sm font-medium text-gray-700 dark:text-gray-300 min-w-[2ch] overflow-hidden">
          <AnimatePresence mode="wait">
            <AnimatedCounter value={likeCount} />
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};

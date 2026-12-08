import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';

// Mini confetti that appears only on success
const SuccessConfetti = () => {
  const particles = Array.from({ length: 12 });
  const colors = ['#6366f1', '#f59e0b', '#ec4899', '#10b981'];
  
  return (
    <div className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center">
      {particles.map((_, i) => {
        const angle = (i / particles.length) * Math.PI * 2;
        const distance = 100 + Math.random() * 50;
        
        return (
          <motion.div
            key={i}
            initial={{
              x: 0,
              y: 0,
              scale: 1,
              opacity: 1
            }}
            animate={{
              x: Math.cos(angle) * distance,
              y: Math.sin(angle) * distance - 100,
              scale: 0,
              opacity: 0,
              rotate: Math.random() * 360
            }}
            transition={{
              duration: 0.8,
              ease: [0.34, 1.56, 0.64, 1]
            }}
            style={{
              position: 'absolute',
              width: 8,
              height: 8,
              borderRadius: '50%',
              backgroundColor: colors[i % colors.length]
            }}
          />
        );
      })}
    </div>
  );
};

export const PostComposer = ({ onPublish, isExpanded = false, onToggle }) => {
  const [showConfetti, setShowConfetti] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const liteMotion = localStorage.getItem('liteMotion') === 'true';

  const handlePublish = async (postData) => {
    setIsPublishing(true);
    
    try {
      await onPublish(postData);
      
      // Show confetti only if not reduced motion
      if (!prefersReducedMotion && !liteMotion) {
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 800);
      }
      
      // Collapse composer
      onToggle(false);
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <>
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            {/* Composer content would go here */}
            <div className="p-4 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
              {/* This is a placeholder - actual composer UI */}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {showConfetti && <SuccessConfetti />}
    </>
  );
};

export const NewPostSlideIn = ({ post, onComplete }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: -50, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ 
        duration: 0.4,
        type: 'spring',
        stiffness: 300,
        damping: 25
      }}
      onAnimationComplete={onComplete}
      className="mb-4"
    >
      {/* Post content */}
    </motion.div>
  );
};

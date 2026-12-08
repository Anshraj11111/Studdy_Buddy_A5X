import { motion } from 'framer-motion';
import { useState } from 'react';

export const MentorCard = ({ 
  mentor, 
  children,
  className = '' 
}) => {
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);
  
  // Check for hover capability
  const hasHover = window.matchMedia('(hover: hover)').matches;

  const handleMouseMove = (e) => {
    if (!hasHover) return;
    
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    const rotateXValue = ((y - centerY) / centerY) * -10; // Max 10deg
    const rotateYValue = ((x - centerX) / centerX) * 10;
    
    setRotateX(rotateXValue);
    setRotateY(rotateYValue);
  };

  const handleMouseLeave = () => {
    setRotateX(0);
    setRotateY(0);
  };

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      animate={{
        rotateX,
        rotateY,
        y: hasHover && (rotateX !== 0 || rotateY !== 0) ? -8 : 0
      }}
      transition={{
        type: 'spring',
        stiffness: 400,
        damping: 30
      }}
      style={{
        transformStyle: 'preserve-3d',
        perspective: 1000
      }}
      className={`relative ${className}`}
    >
      {children}
      
      {/* Online status pulse */}
      {mentor?.isOnline && (
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.7, 1, 0.7]
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut'
          }}
          className="absolute top-4 right-4 w-3 h-3 bg-green-500 rounded-full"
        />
      )}
    </motion.div>
  );
};

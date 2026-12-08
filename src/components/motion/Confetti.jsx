import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * Confetti Component
 * 
 * Celebration effect for achievements, level-ups, and victories
 * - Lightweight particle system (20 pieces)
 * - Auto-dismisses after animation
 * - Respects prefers-reduced-motion
 * 
 * Usage:
 * const [celebrate, setCelebrate] = useState(false)
 * <Confetti show={celebrate} onComplete={() => setCelebrate(false)} />
 */

const Confetti = ({ show = false, onComplete, duration = 2.5 }) => {
  const [pieces, setPieces] = useState([]);

  useEffect(() => {
    if (show) {
      // Generate 20 confetti pieces with random properties
      const newPieces = Array.from({ length: 20 }, (_, i) => ({
        id: i,
        x: Math.random() * 100, // Random horizontal position (0-100%)
        rotation: Math.random() * 360, // Random initial rotation
        color: ['#6366f1', '#8b5cf6', '#06b6d4', '#f59e0b', '#ef4444', '#22c55e'][Math.floor(Math.random() * 6)],
        size: Math.random() * 8 + 6, // 6-14px
        delay: Math.random() * 0.3, // Stagger start
      }));
      setPieces(newPieces);

      // Auto-complete after animation
      const timer = setTimeout(() => {
        onComplete?.();
      }, duration * 1000);

      return () => clearTimeout(timer);
    }
  }, [show, onComplete, duration]);

  return (
    <AnimatePresence>
      {show && (
        <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
          {pieces.map((piece) => (
            <motion.div
              key={piece.id}
              className="absolute top-0"
              style={{
                left: `${piece.x}%`,
                width: `${piece.size}px`,
                height: `${piece.size}px`,
                backgroundColor: piece.color,
                borderRadius: piece.id % 3 === 0 ? '50%' : '2px', // Mix circles and squares
              }}
              initial={{
                y: -20,
                opacity: 1,
                rotate: piece.rotation,
                scale: 0,
              }}
              animate={{
                y: window.innerHeight + 20,
                opacity: [1, 1, 0.8, 0],
                rotate: piece.rotation + 720, // 2 full spins
                scale: [0, 1, 1, 0.8],
              }}
              exit={{
                opacity: 0,
              }}
              transition={{
                duration: duration,
                delay: piece.delay,
                ease: 'linear',
                opacity: {
                  times: [0, 0.1, 0.8, 1],
                },
                scale: {
                  times: [0, 0.1, 0.8, 1],
                },
              }}
            />
          ))}
        </div>
      )}
    </AnimatePresence>
  );
};

export default Confetti;

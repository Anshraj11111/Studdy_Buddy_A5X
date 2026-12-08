import { motion } from 'framer-motion';
import { useState } from 'react';

export const ButtonRipple = ({ children, className = '', ...props }) => {
  const [ripples, setRipples] = useState([]);

  const addRipple = (e) => {
    const button = e.currentTarget;
    const rect = button.getBoundingClientRect();
    
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const ripple = {
      x,
      y,
      id: Date.now()
    };
    
    setRipples(prev => [...prev, ripple]);
    
    setTimeout(() => {
      setRipples(prev => prev.filter(r => r.id !== ripple.id));
    }, 600);
  };

  return (
    <motion.button
      {...props}
      onClick={(e) => {
        addRipple(e);
        props.onClick?.(e);
      }}
      whileTap={{ scale: 0.97 }}
      className={`relative overflow-hidden ${className}`}
    >
      {children}
      
      {ripples.map(ripple => (
        <motion.span
          key={ripple.id}
          initial={{
            scale: 0,
            opacity: 0.5,
            x: ripple.x,
            y: ripple.y
          }}
          animate={{
            scale: 4,
            opacity: 0
          }}
          transition={{
            duration: 0.6,
            ease: 'easeOut'
          }}
          className="absolute w-5 h-5 bg-white rounded-full pointer-events-none"
          style={{
            left: 0,
            top: 0,
            transform: 'translate(-50%, -50%)'
          }}
        />
      ))}
    </motion.button>
  );
};

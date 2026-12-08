import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { Copy, Check, Share2 } from 'lucide-react';

export const CopyButton = ({ 
  text, 
  onCopy,
  variant = 'copy', // 'copy' | 'share'
  size = 'md' 
}) => {
  const [isCopied, setIsCopied] = useState(false);

  const handleClick = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setIsCopied(true);
      onCopy?.();
      
      setTimeout(() => setIsCopied(false), 1500);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12'
  };

  const iconSizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6'
  };

  const Icon = variant === 'share' ? Share2 : Copy;

  return (
    <motion.button
      onClick={handleClick}
      whileTap={{ scale: 0.95 }}
      className={`
        ${sizeClasses[size]} rounded-full 
        flex items-center justify-center
        bg-gray-100 dark:bg-gray-800 
        hover:bg-gray-200 dark:hover:bg-gray-700
        text-gray-600 dark:text-gray-400
        transition-colors duration-200
        focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2
        dark:focus:ring-offset-gray-900
      `}
      aria-label={isCopied ? 'Copied!' : variant === 'share' ? 'Share' : 'Copy'}
    >
      <AnimatePresence mode="wait">
        {isCopied ? (
          <motion.div
            key="check"
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0, rotate: 180 }}
            transition={{ type: 'spring', stiffness: 500, damping: 20 }}
          >
            <Check className={`${iconSizeClasses[size]} text-green-600 dark:text-green-400`} />
          </motion.div>
        ) : (
          <motion.div
            key="icon"
            initial={{ scale: 0, rotate: 180 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0, rotate: -180 }}
            transition={{ type: 'spring', stiffness: 500, damping: 20 }}
          >
            <Icon className={iconSizeClasses[size]} />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.button>
  );
};

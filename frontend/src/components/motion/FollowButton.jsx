import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Loader2, MessageCircle } from 'lucide-react';

export const FollowButton = ({ 
  status = 'follow', // 'follow' | 'pending' | 'following' | 'message'
  onStatusChange,
  disabled = false,
  size = 'md'
}) => {
  const [isLoading, setIsLoading] = useState(false);
  
  const handleClick = async () => {
    if (disabled || isLoading) return;
    
    setIsLoading(true);
    try {
      await onStatusChange?.(status);
    } finally {
      setIsLoading(false);
    }
  };

  const sizeClasses = {
    sm: 'px-3 py-1 text-sm',
    md: 'px-4 py-2 text-sm',
    lg: 'px-5 py-2.5 text-base'
  };

  const configs = {
    follow: {
      label: 'Follow',
      bgClass: 'bg-indigo-600 hover:bg-indigo-700 text-white',
      icon: null
    },
    pending: {
      label: 'Pending',
      bgClass: 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300',
      icon: <Loader2 className="w-4 h-4 animate-spin" />
    },
    following: {
      label: 'Following',
      bgClass: 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 dark:hover:text-red-400',
      icon: (
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 500, damping: 15 }}
        >
          <Check className="w-4 h-4" />
        </motion.div>
      )
    },
    message: {
      label: 'Message',
      bgClass: 'bg-indigo-600 hover:bg-indigo-700 text-white',
      icon: <MessageCircle className="w-4 h-4" />
    }
  };

  const config = configs[status] || configs.follow;

  return (
    <motion.button
      onClick={handleClick}
      disabled={disabled || isLoading}
      whileTap={{ scale: 0.97 }}
      layout
      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      className={`
        ${sizeClasses[size]} ${config.bgClass}
        rounded-full font-medium inline-flex items-center gap-2
        transition-colors duration-200
        disabled:opacity-50 disabled:cursor-not-allowed
        focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 
        dark:focus:ring-offset-gray-900
        min-w-[100px] justify-center
      `}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        <>
          {config.icon}
          <motion.span
            key={status}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.2 }}
          >
            {config.label}
          </motion.span>
        </>
      )}
    </motion.button>
  );
};

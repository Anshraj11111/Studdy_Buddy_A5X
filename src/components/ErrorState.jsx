import { motion } from 'framer-motion';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { VARIANTS, DURATION } from './motion/constants';
import { PressableButton } from './motion';

/**
 * ErrorState - Friendly error display with retry
 * 
 * @param {string} title - Error title (optional, default: "Oops, something went wrong")
 * @param {string} message - Error message (optional)
 * @param {function} onRetry - Retry callback
 * @param {string} className - Additional classes
 */
export default function ErrorState({
  title = 'Oops, something went wrong',
  message = 'We couldn\'t load this content. Please try again.',
  onRetry,
  className = '',
}) {
  return (
    <motion.div
      variants={VARIANTS.fadeIn}
      initial="initial"
      animate="animate"
      transition={{ duration: DURATION.normal }}
      className={`flex flex-col items-center justify-center text-center py-16 px-4 ${className}`}
    >
      {/* Icon */}
      <motion.div
        initial={{ scale: 0, rotate: -30 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ 
          type: 'spring', 
          stiffness: 260, 
          damping: 20,
          delay: 0.1 
        }}
        className="mb-4 w-16 h-16 rounded-2xl flex items-center justify-center"
        style={{ background: 'var(--danger-soft)' }}
      >
        <AlertTriangle size={32} style={{ color: 'var(--danger)' }} />
      </motion.div>

      {/* Title */}
      <motion.h3
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="text-lg font-bold mb-2"
        style={{ color: 'var(--text)' }}
      >
        {title}
      </motion.h3>

      {/* Message */}
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="text-sm max-w-md mb-6"
        style={{ color: 'var(--muted)' }}
      >
        {message}
      </motion.p>

      {/* Retry Button */}
      {onRetry && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
        >
          <PressableButton
            variant="primary"
            size="md"
            onClick={onRetry}
          >
            <RefreshCw size={16} />
            Try Again
          </PressableButton>
        </motion.div>
      )}
    </motion.div>
  );
}

/**
 * OfflineState - Special error for offline status
 */
export function OfflineState({ onRetry, className = '' }) {
  return (
    <ErrorState
      title="You're offline"
      message="Check your internet connection and try again."
      onRetry={onRetry}
      className={className}
    />
  );
}

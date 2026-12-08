import { motion } from 'framer-motion';
import { VARIANTS, DURATION } from './motion/constants';

/**
 * EmptyState - Encouraging empty state with icon and CTA
 * 
 * @param {Component} icon - Lucide icon component
 * @param {string} title - Main message
 * @param {string} description - Supporting text
 * @param {ReactNode} action - Button or link (optional)
 * @param {string} className - Additional classes
 */
export default function EmptyState({
  icon: Icon,
  title = 'Nothing here yet',
  description = 'Get started by creating something new',
  action,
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
      {Icon && (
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
          style={{ background: 'var(--accent-soft)' }}
        >
          <Icon size={32} style={{ color: 'var(--accent)' }} />
        </motion.div>
      )}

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

      {/* Description */}
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="text-sm max-w-md mb-6"
        style={{ color: 'var(--muted)' }}
      >
        {description}
      </motion.p>

      {/* Action */}
      {action && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
        >
          {action}
        </motion.div>
      )}
    </motion.div>
  );
}

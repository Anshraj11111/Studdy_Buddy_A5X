import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { INTERACTIONS } from './constants';

/**
 * PressableButton - Unified button with consistent interactions
 * Hover, press, loading, and disabled states
 * 
 * @param {ReactNode} children - Button content
 * @param {string} variant - 'primary', 'secondary', 'outline', 'ghost', 'danger'
 * @param {string} size - 'sm', 'md', 'lg'
 * @param {boolean} loading - Show loading spinner
 * @param {boolean} disabled - Disable button
 * @param {function} onClick - Click handler
 * @param {string} className - Additional classes
 */
export default function PressableButton({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  onClick,
  className = '',
  ...props
}) {
  const baseClasses = 'inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-all';

  const variants = {
    primary: 'text-white',
    secondary: 'text-white',
    outline: '',
    ghost: '',
    danger: 'text-white',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2.5 text-sm',
    lg: 'px-6 py-3 text-base',
  };

  const getStyles = () => {
    const styles = {
      primary: {
        background: 'var(--accent)',
        border: 'none',
      },
      secondary: {
        background: 'var(--accent-2)',
        border: 'none',
      },
      outline: {
        background: 'transparent',
        border: '1px solid var(--accent)',
        color: 'var(--accent)',
      },
      ghost: {
        background: 'var(--accent-soft)',
        border: 'none',
        color: 'var(--accent)',
      },
      danger: {
        background: 'var(--danger)',
        border: 'none',
      },
    };

    return styles[variant];
  };

  const isDisabled = disabled || loading;

  return (
    <motion.button
      className={`${baseClasses} ${variants[variant]} ${sizes[size]} ${className}`}
      style={{
        ...getStyles(),
        cursor: isDisabled ? 'not-allowed' : 'pointer',
        opacity: isDisabled ? 0.6 : 1,
      }}
      whileHover={!isDisabled ? { 
        filter: 'brightness(1.1)',
        y: -1,
        boxShadow: 'var(--shadow-md)',
      } : {}}
      whileTap={!isDisabled ? INTERACTIONS.tap : {}}
      onClick={isDisabled ? undefined : onClick}
      disabled={isDisabled}
      {...props}
    >
      {loading && (
        <motion.div
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.2 }}
        >
          <Loader2 size={16} className="animate-spin" />
        </motion.div>
      )}
      {children}
    </motion.button>
  );
}

/**
 * IconButton - Square button for icons
 */
export function IconButton({
  children,
  variant = 'ghost',
  size = 'md',
  loading = false,
  disabled = false,
  onClick,
  className = '',
  ...props
}) {
  const sizes = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12',
  };

  return (
    <PressableButton
      variant={variant}
      size={size}
      loading={loading}
      disabled={disabled}
      onClick={onClick}
      className={`!p-0 ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </PressableButton>
  );
}

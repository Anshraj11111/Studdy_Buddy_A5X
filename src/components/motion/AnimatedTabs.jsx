import { motion, AnimatePresence } from 'framer-motion';
import { DURATION, EASING } from './constants';

/**
 * AnimatedTabs - Tabs with sliding active indicator
 * 
 * @param {Array} tabs - Array of { id, label, icon? }
 * @param {string} activeTab - Current active tab ID
 * @param {function} onChange - Callback when tab changes
 * @param {string} className - Additional classes for container
 * @param {string} variant - 'pills' or 'underline' (default: 'pills')
 */
export default function AnimatedTabs({
  tabs = [],
  activeTab,
  onChange,
  className = '',
  variant = 'pills',
}) {
  if (variant === 'underline') {
    return <UnderlineTabs {...{ tabs, activeTab, onChange, className }} />;
  }

  return <PillTabs {...{ tabs, activeTab, onChange, className }} />;
}

// Pill-style tabs (default)
function PillTabs({ tabs, activeTab, onChange, className }) {
  return (
    <div className={`inline-flex gap-2 p-1 rounded-xl ${className}`} style={{ background: 'var(--surface-2)' }}>
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;

        return (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className="relative px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            style={{
              color: isActive ? 'var(--accent)' : 'var(--muted)',
            }}
          >
            {/* Sliding background */}
            {isActive && (
              <motion.div
                layoutId="activeTab"
                className="absolute inset-0 rounded-lg"
                style={{
                  background: 'var(--accent-soft)',
                  border: '1px solid var(--accent)',
                }}
                transition={{
                  type: 'spring',
                  stiffness: 400,
                  damping: 30,
                }}
              />
            )}

            {/* Content */}
            <span className="relative z-10 flex items-center gap-2">
              {Icon && <Icon size={16} />}
              {tab.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}

// Underline-style tabs
function UnderlineTabs({ tabs, activeTab, onChange, className }) {
  return (
    <div className={`flex gap-6 border-b ${className}`} style={{ borderColor: 'var(--border)' }}>
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;

        return (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className="relative px-1 py-3 text-sm font-medium transition-colors"
            style={{
              color: isActive ? 'var(--accent)' : 'var(--muted)',
            }}
          >
            {/* Content */}
            <span className="flex items-center gap-2">
              {Icon && <Icon size={16} />}
              {tab.label}
            </span>

            {/* Sliding underline */}
            {isActive && (
              <motion.div
                layoutId="activeTabUnderline"
                className="absolute bottom-0 left-0 right-0 h-0.5"
                style={{ background: 'var(--accent)' }}
                transition={{
                  type: 'spring',
                  stiffness: 400,
                  damping: 30,
                }}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}

/**
 * TabContent - Animated content area for tabs
 * Use with AnimatedTabs for smooth content transitions
 */
export function TabContent({ children, activeTab, className = '' }) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{
          duration: DURATION.normal,
          ease: EASING.smooth,
        }}
        className={className}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

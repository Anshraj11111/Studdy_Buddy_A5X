/**
 * Shared Motion Constants
 * Consistent animation values across the entire app
 */

// Durations (in seconds)
export const DURATION = {
  fast: 0.15,
  normal: 0.25,
  slow: 0.45,
  countUp: 1.2,
  pageTransition: 0.25,
};

// Easing curves
export const EASING = {
  smooth: [0.22, 1, 0.36, 1], // cubic-bezier - main easing
  spring: { type: 'spring', stiffness: 260, damping: 20 },
  bounce: { type: 'spring', stiffness: 400, damping: 10 },
};

// Stagger timing
export const STAGGER = {
  fast: 0.05,
  normal: 0.08,
  slow: 0.12,
  maxItems: 6, // Cap stagger for large lists
};

// Common animation variants
export const VARIANTS = {
  // Fade in from invisible
  fadeIn: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
  },

  // Slide up with fade
  slideUp: {
    initial: { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -24 },
  },

  // Slide down with fade
  slideDown: {
    initial: { opacity: 0, y: -24 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: 24 },
  },

  // Scale in (pop)
  scale: {
    initial: { opacity: 0, scale: 0.9 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.9 },
  },

  // Container for stagger children
  staggerContainer: {
    initial: { opacity: 0 },
    animate: {
      opacity: 1,
      transition: {
        staggerChildren: STAGGER.normal,
        delayChildren: 0.1,
      },
    },
  },

  // Individual stagger item
  staggerItem: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
  },
};

// Interactive feedback
export const INTERACTIONS = {
  // Hover lift
  hover: {
    y: -4,
    transition: { duration: DURATION.fast, ease: EASING.smooth },
  },

  // Press/tap scale
  tap: {
    scale: 0.97,
    transition: { duration: DURATION.fast },
  },

  // Hover scale (for icons/buttons)
  hoverScale: {
    scale: 1.05,
    transition: { duration: DURATION.fast, ease: EASING.smooth },
  },

  // Hover brightness (for images/cards)
  hoverBrightness: {
    filter: 'brightness(1.1)',
    transition: { duration: DURATION.fast },
  },
};

// Page transition
export const PAGE_TRANSITION = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: {
    duration: DURATION.pageTransition,
    ease: EASING.smooth,
  },
};

// Reduced motion preferences
export const REDUCED_MOTION_VARIANTS = {
  fadeIn: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
  },
  // For reduced motion: just fade, no movement
  slideUp: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
  },
};

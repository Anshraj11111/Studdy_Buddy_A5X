import { motion, AnimatePresence } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import { PAGE_TRANSITION } from './constants';

/**
 * PageTransition - Smooth page transitions between routes
 * Wrap your route components with this for fade + slide animations
 * 
 * Usage in App.jsx:
 * <PageTransition>
 *   <Routes>
 *     <Route path="/" element={<Home />} />
 *   </Routes>
 * </PageTransition>
 * 
 * Or wrap individual route components:
 * <Route path="/" element={<PageTransition><Home /></PageTransition>} />
 */
export default function PageTransition({ children, className = '' }) {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial="initial"
        animate="animate"
        exit="exit"
        variants={PAGE_TRANSITION}
        className={className}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

/**
 * FadeTransition - Simple fade only (no movement)
 * For when slide feels too heavy
 */
export function FadeTransition({ children, className = '' }) {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className={className}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

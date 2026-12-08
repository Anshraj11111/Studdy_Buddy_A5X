import { useState, useEffect } from 'react';

/**
 * useDelayedLoading - Only show loading state after a delay
 * Prevents flash of loading skeleton for fast requests
 * 
 * @param {boolean} isLoading - Actual loading state
 * @param {number} delay - Delay in ms (default: 150ms)
 * @returns {boolean} - Whether to show loading UI
 * 
 * Usage:
 * const [loading, setLoading] = useState(false);
 * const showLoading = useDelayedLoading(loading);
 * 
 * return showLoading ? <Skeleton /> : <Content />;
 */
export default function useDelayedLoading(isLoading, delay = 150) {
  const [showLoading, setShowLoading] = useState(false);

  useEffect(() => {
    if (isLoading) {
      // Start timer to show loading after delay
      const timer = setTimeout(() => {
        setShowLoading(true);
      }, delay);

      return () => clearTimeout(timer);
    } else {
      // Hide loading immediately when done
      setShowLoading(false);
    }
  }, [isLoading, delay]);

  return showLoading;
}

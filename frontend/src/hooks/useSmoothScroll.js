import { useEffect } from 'react';
import Lenis from '@studio-freight/lenis';

let lenisInstance = null;

export const useSmoothScroll = (enabled = true) => {
  useEffect(() => {
    if (!enabled) return;

    // Create Lenis instance with optimized settings for smooth, responsive scroll
    lenisInstance = new Lenis({
      duration: 0.8, // Reduced from 1.2 for snappier feel
      easing: (t) => 1 - Math.pow(1 - t, 3), // Simpler ease-out cubic
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 0.8, // Reduced from 1 for less lag
      smoothTouch: false, // Keep touch native for better mobile experience
      touchMultiplier: 1.5, // Reduced from 2
      infinite: false,
      syncTouch: true, // Better touch sync
      syncTouchLerp: 0.1, // Smooth touch interpolation
    });

    // Animation loop
    function raf(time) {
      lenisInstance.raf(time);
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    // Cleanup
    return () => {
      if (lenisInstance) {
        lenisInstance.destroy();
        lenisInstance = null;
      }
    };
  }, [enabled]);

  return lenisInstance;
};

export const scrollTo = (target, options = {}) => {
  if (lenisInstance) {
    lenisInstance.scrollTo(target, options);
  }
};

export const getLenis = () => lenisInstance;

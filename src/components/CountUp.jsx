import React, { useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';
import { DURATION } from './motion/constants';

const CountUp = ({ 
  end, 
  duration = DURATION.countUp,
  prefix = '', 
  suffix = '',
  decimals = 0,
  separator = '',
  className = ''
}) => {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });
  const [hasAnimated, setHasAnimated] = useState(false);

  useEffect(() => {
    if (isInView && !hasAnimated && end > 0) { // Only animate if end value is greater than 0
      setHasAnimated(true);
      let startTime;
      let animationFrame;

      const animate = (currentTime) => {
        if (!startTime) startTime = currentTime;
        const progress = Math.min((currentTime - startTime) / (duration * 1000), 1);

        // Easing function (ease-out cubic)
        const easedProgress = 1 - Math.pow(1 - progress, 3);
        const currentCount = Math.floor(easedProgress * end);

        setCount(currentCount);

        if (progress < 1) {
          animationFrame = requestAnimationFrame(animate);
        } else {
          setCount(end);
        }
      };

      animationFrame = requestAnimationFrame(animate);

      return () => {
        if (animationFrame) {
          cancelAnimationFrame(animationFrame);
        }
      };
    }
  }, [isInView, end, duration, hasAnimated]);

  // Update count immediately if end changes after animation
  useEffect(() => {
    if (hasAnimated && end !== count) {
      setCount(end);
    }
  }, [end, hasAnimated, count]);

  const formatNumber = (num) => {
    const fixed = num.toFixed(decimals);
    if (separator === ',') {
      return fixed.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }
    return fixed;
  };

  return (
    <span ref={ref} className={className}>
      {prefix}{formatNumber(count)}{suffix}
    </span>
  );
};

export default CountUp;

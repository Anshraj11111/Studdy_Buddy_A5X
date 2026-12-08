import { useState, useRef } from 'react';
import { motion } from 'framer-motion';

/**
 * SpotlightCard - Card with mouse-following radial glow
 * Only activates on devices with hover capability
 * 
 * @param {ReactNode} children - Card content
 * @param {string} className - Additional classes
 * @param {string} spotlightColor - Glow color (default: accent)
 * @param {number} spotlightSize - Glow radius in pixels (default: 300)
 */
export default function SpotlightCard({
  children,
  className = '',
  spotlightColor = 'var(--accent)',
  spotlightSize = 300,
  ...props
}) {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const cardRef = useRef(null);

  // Check if device supports hover (desktop/laptop)
  const supportsHover = window.matchMedia('(hover: hover)').matches;

  const handleMouseMove = (e) => {
    if (!cardRef.current || !supportsHover) return;

    const rect = cardRef.current.getBoundingClientRect();
    setMousePosition({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  const handleMouseEnter = () => {
    if (supportsHover) setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
  };

  return (
    <div
      ref={cardRef}
      className={`relative overflow-hidden ${className}`}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      {...props}
    >
      {/* Spotlight glow */}
      {supportsHover && (
        <motion.div
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300"
          style={{
            opacity: isHovered ? 0.6 : 0,
            background: `radial-gradient(${spotlightSize}px circle at ${mousePosition.x}px ${mousePosition.y}px, ${spotlightColor}, transparent 80%)`,
          }}
          aria-hidden="true"
        />
      )}

      {/* Card content */}
      <div className="relative z-10">{children}</div>
    </div>
  );
}

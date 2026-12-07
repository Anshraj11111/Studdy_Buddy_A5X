import { useState } from 'react'

/**
 * Avatar component with fallback to colored initials
 * @param {string} name - User's name for initials
 * @param {string} src - Image URL
 * @param {number} size - Size in pixels (default: 40)
 * @param {string} className - Additional classes
 */
export default function Avatar({ name = 'User', src, size = 40, className = '' }) {
  const [imageError, setImageError] = useState(false)
  
  // Generate color from name hash
  const getColorFromName = (str) => {
    let hash = 0
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash)
    }
    
    const colors = [
      '#6366f1', // indigo
      '#8b5cf6', // purple
      '#06b6d4', // cyan
      '#10b981', // emerald
      '#f59e0b', // amber
      '#ef4444', // red
      '#ec4899', // pink
      '#3b82f6', // blue
    ]
    
    return colors[Math.abs(hash) % colors.length]
  }
  
  // Get initials from name
  const getInitials = (name) => {
    const parts = name.trim().split(' ')
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
    }
    return name.substring(0, 2).toUpperCase()
  }
  
  const bgColor = getColorFromName(name)
  const initials = getInitials(name)
  
  const shouldShowImage = src && !imageError
  
  return (
    <div
      className={`inline-flex items-center justify-center rounded-full overflow-hidden flex-shrink-0 ${className}`}
      style={{
        width: size,
        height: size,
        backgroundColor: shouldShowImage ? 'transparent' : bgColor,
        color: 'white',
        fontWeight: 700,
        fontSize: size * 0.4,
      }}
    >
      {shouldShowImage ? (
        <img
          src={src}
          alt={name}
          onError={() => setImageError(true)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
        />
      ) : (
        <span>{initials}</span>
      )}
    </div>
  )
}

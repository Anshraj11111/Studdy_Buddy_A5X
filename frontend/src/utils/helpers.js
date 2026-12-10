/**
 * Pluralize a word based on count
 * @param {number} count - The count
 * @param {string} singular - Singular form
 * @param {string} plural - Plural form (optional, defaults to singular + 's')
 * @returns {string} - Formatted string with count and word
 */
export function pluralize(count, singular, plural) {
  const word = count === 1 ? singular : (plural || `${singular}s`);
  return `${count} ${word}`;
}

/**
 * Format duration in seconds to readable format
 * @param {number} seconds - Duration in seconds
 * @returns {string} - Formatted duration (e.g., "12 min", "1 hr 30 min")
 */
export function formatDuration(seconds) {
  if (!seconds || isNaN(seconds) || seconds <= 0) return null;
  
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  
  if (hours > 0) {
    return remainingMinutes > 0 
      ? `${hours} hr ${remainingMinutes} min`
      : `${hours} hr`;
  }
  
  return `${minutes} min`;
}

/**
 * Normalize title spacing (emojis and separators)
 * @param {string} title - The title string
 * @returns {string} - Normalized title
 */
export function normalizeTitle(title) {
  if (!title) return '';
  
  return title
    // Add space after emoji if missing
    .replace(/([\u{1F300}-\u{1F9FF}])([^\s])/gu, '$1 $2')
    // Add space before emoji if missing
    .replace(/([^\s])([\u{1F300}-\u{1F9FF}])/gu, '$1 $2')
    // Normalize pipe separator spacing
    .replace(/\s*\|\s*/g, ' | ')
    // Remove double spaces
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Calculate consistent spacing based on scale
 * @param {number} multiplier - Multiplier (1-12)
 * @returns {number} - Spacing in pixels
 */
export function spacing(multiplier) {
  const scale = [0, 4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 160, 192];
  return scale[multiplier] || 16;
}

/**
 * Utility functions for ID generation and string manipulation.
 */

/**
 * Generates a unique itinerary ID with a timestamp prefix for sortability.
 * Format: itin_<timestamp>_<random>
 */
export function generateItineraryId(): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 9);
  return `itin_${timestamp}_${random}`;
}

/**
 * Generates a unique activity ID.
 */
export function generateActivityId(): string {
  const random = Math.random().toString(36).substring(2, 11);
  return `act_${random}`;
}

/**
 * Generates a unique message ID for chat.
 */
export function generateMessageId(): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 7);
  return `msg_${timestamp}_${random}`;
}

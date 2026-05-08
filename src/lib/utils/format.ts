/**
 * Formatting utility functions for NomadIQ.
 */
import { format, parseISO, differenceInDays } from "date-fns";

/**
 * Formats a currency amount with locale-aware formatting.
 */
export function formatCurrency(
  amount: number,
  currency: string = "USD",
  locale: string = "en-US",
): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Formats an ISO date string for display.
 */
export function formatDate(isoDate: string, pattern: string = "MMMM d, yyyy"): string {
  try {
    return format(parseISO(isoDate), pattern);
  } catch {
    return isoDate;
  }
}

/**
 * Returns the number of trip days from start/end date strings.
 */
export function getTripDuration(startDate: string, endDate: string): number {
  try {
    return differenceInDays(parseISO(endDate), parseISO(startDate));
  } catch {
    return 0;
  }
}

/**
 * Formats a duration in minutes to human-readable string.
 * e.g. 90 → "1h 30m"
 */
export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
}

/**
 * Truncates a string to a maximum length with an ellipsis.
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return `${text.substring(0, maxLength - 3)}...`;
}

/**
 * Converts a score (0-100) to a label and color class.
 */
export function scoreToLabel(score: number): { label: string; colorClass: string } {
  if (score >= 90) return { label: "Excellent", colorClass: "score-excellent" };
  if (score >= 75) return { label: "Great", colorClass: "score-great" };
  if (score >= 60) return { label: "Good", colorClass: "score-good" };
  if (score >= 40) return { label: "Fair", colorClass: "score-fair" };
  return { label: "Poor", colorClass: "score-poor" };
}

/**
 * Returns the star rating string (e.g., 4.5 → "★★★★½").
 */
export function formatStarRating(rating: number): string {
  const stars = Math.round(rating * 2) / 2;
  const full = Math.floor(stars);
  const half = stars % 1 !== 0;
  return "★".repeat(full) + (half ? "½" : "") + "☆".repeat(Math.max(0, 5 - Math.ceil(stars)));
}

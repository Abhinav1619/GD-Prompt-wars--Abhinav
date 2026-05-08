/**
 * Core TypeScript types for NomadIQ Travel Planning Engine
 * Strict typing ensures code quality and maintainability
 */

// ── Trip Planning Types ──────────────────────────────────────────────────────

/** User travel preferences for AI-driven planning */
export interface TravelPreferences {
  destinations: string[];
  startDate: string; // ISO 8601 date string
  endDate: string;   // ISO 8601 date string
  budget: Budget;
  travelers: TravelerConfig;
  interests: TravelInterest[];
  mobilityNeeds: MobilityNeeds;
  dietaryRequirements: DietaryRequirement[];
  accommodationStyle: AccommodationStyle;
  transportPreferences: TransportMode[];
  pacePreference: PacePreference;
}

export interface Budget {
  total: number;
  currency: string;
  breakdown: BudgetBreakdown;
}

export interface BudgetBreakdown {
  accommodation: number;
  transport: number;
  food: number;
  activities: number;
  emergency: number;
}

export interface TravelerConfig {
  adults: number;
  children: number;
  infants: number;
}

export type TravelInterest =
  | "adventure"
  | "culture"
  | "food"
  | "nature"
  | "nightlife"
  | "relaxation"
  | "shopping"
  | "history"
  | "art"
  | "sports"
  | "wellness"
  | "photography";

export type MobilityNeeds = "none" | "wheelchair" | "limited_mobility" | "stroller";

export type DietaryRequirement =
  | "none"
  | "vegetarian"
  | "vegan"
  | "halal"
  | "kosher"
  | "gluten_free"
  | "nut_free"
  | "dairy_free";

export type AccommodationStyle =
  | "budget_hostel"
  | "mid_range_hotel"
  | "luxury_hotel"
  | "boutique_hotel"
  | "airbnb"
  | "resort"
  | "camping";

export type TransportMode =
  | "flight"
  | "train"
  | "bus"
  | "car_rental"
  | "taxi"
  | "public_transit"
  | "walking"
  | "cycling";

export type PacePreference = "relaxed" | "moderate" | "intensive";

// ── Itinerary Types ──────────────────────────────────────────────────────────

/** Complete AI-generated travel itinerary */
export interface Itinerary {
  id: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
  preferences: TravelPreferences;
  days: ItineraryDay[];
  summary: ItinerarySummary;
  scores: TravelScores;
  status: ItineraryStatus;
}

export interface ItineraryDay {
  date: string;
  dayNumber: number;
  theme: string;
  activities: Activity[];
  accommodation: Accommodation;
  estimatedCost: number;
  weatherForecast?: WeatherForecast;
  tips: string[];
}

export interface Activity {
  id: string;
  name: string;
  description: string;
  location: GeoLocation;
  placeId?: string;  // Google Places ID
  category: ActivityCategory;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  estimatedCost: number;
  currency: string;
  bookingUrl?: string;
  rating?: number;
  isHiddenGem: boolean;
  accessibilityInfo: AccessibilityInfo;
  imageUrl?: string;
  tags: string[];
}

export type ActivityCategory =
  | "attraction"
  | "restaurant"
  | "cafe"
  | "accommodation"
  | "transport"
  | "shopping"
  | "entertainment"
  | "nature"
  | "cultural"
  | "wellness";

export interface Accommodation {
  name: string;
  address: string;
  location: GeoLocation;
  placeId?: string;
  checkIn: string;
  checkOut: string;
  pricePerNight: number;
  totalPrice: number;
  rating?: number;
  amenities: string[];
  bookingUrl?: string;
}

export interface GeoLocation {
  lat: number;
  lng: number;
  address?: string;
  city?: string;
  country?: string;
}

export interface AccessibilityInfo {
  wheelchairAccessible: boolean;
  hasElevator?: boolean;
  hasAudioGuide?: boolean;
  hasSignLanguage?: boolean;
}

export interface ItinerarySummary {
  totalDays: number;
  totalActivities: number;
  totalEstimatedCost: number;
  currency: string;
  topHighlights: string[];
  bestTimeToVisit: string;
  packingTips: string[];
}

export interface TravelScores {
  confidenceScore: number;      // 0-100: how well this matches preferences
  budgetEfficiencyScore: number; // 0-100: value for money
  crowdAvoidanceScore: number;   // 0-100: how well crowds are avoided
  accessibilityScore: number;    // 0-100: accessibility rating
  overallScore: number;          // 0-100: composite score
}

export type ItineraryStatus = "generating" | "ready" | "modified" | "error";

// ── Weather Types ────────────────────────────────────────────────────────────

export interface WeatherForecast {
  date: string;
  condition: WeatherCondition;
  temperatureHigh: number;
  temperatureLow: number;
  precipitation: number; // probability 0-100
  humidity: number;
  windSpeed: number;
  icon: string;
  advisory?: string;
}

export type WeatherCondition =
  | "sunny"
  | "partly_cloudy"
  | "cloudy"
  | "rainy"
  | "stormy"
  | "snowy"
  | "foggy"
  | "windy";

// ── AI Chat Types ────────────────────────────────────────────────────────────

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  metadata?: ChatMessageMetadata;
}

export interface ChatMessageMetadata {
  relatedActivityId?: string;
  suggestedUpdate?: Partial<ItineraryDay>;
  confidence?: number;
}

// ── API Types ────────────────────────────────────────────────────────────────

/** Standard API response wrapper */
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: ApiError;
  timestamp: string;
}

export interface ApiError {
  code: string;
  message: string;
  details?: unknown;
}

/** Plan generation request payload */
export interface PlanRequest {
  preferences: TravelPreferences;
  userId?: string;
}

/** Plan generation response */
export interface PlanResponse {
  itinerary: Itinerary;
  processingTimeMs: number;
}

/** Places search request */
export interface PlacesSearchRequest {
  query: string;
  location?: GeoLocation;
  radius?: number;
  type?: string;
}

/** Google Places result */
export interface PlaceResult {
  placeId: string;
  name: string;
  address: string;
  location: GeoLocation;
  rating?: number;
  totalRatings?: number;
  priceLevel?: number;
  photoUrl?: string;
  types: string[];
  openNow?: boolean;
}

// ── UI State Types ───────────────────────────────────────────────────────────

export interface LoadingState {
  isLoading: boolean;
  message?: string;
  progress?: number;
}

export type ThemeMode = "dark" | "light";

export interface ToastNotification {
  id: string;
  type: "success" | "error" | "info" | "warning";
  title: string;
  message?: string;
  duration?: number;
}

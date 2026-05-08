/**
 * Zod validation schemas for all API inputs.
 * Provides runtime type safety, input sanitization, and detailed error messages.
 */
import { z } from "zod";

// ── Primitives ───────────────────────────────────────────────────────────────

/** ISO 8601 date string validator */
const isoDateString = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format");

/** Valid currency codes */
const currencyCode = z
  .string()
  .length(3, "Currency must be a 3-letter ISO 4217 code")
  .toUpperCase();

// ── Budget Schema ────────────────────────────────────────────────────────────

export const BudgetBreakdownSchema = z.object({
  accommodation: z.number().min(0, "Accommodation budget cannot be negative"),
  transport: z.number().min(0),
  food: z.number().min(0),
  activities: z.number().min(0),
  emergency: z.number().min(0),
});

export const BudgetSchema = z.object({
  total: z
    .number()
    .min(100, "Minimum budget is 100")
    .max(1_000_000, "Budget exceeds maximum allowed"),
  currency: currencyCode,
  breakdown: BudgetBreakdownSchema,
});

// ── Traveler Schema ──────────────────────────────────────────────────────────

export const TravelerConfigSchema = z.object({
  adults: z.number().int().min(1, "At least 1 adult required").max(20),
  children: z.number().int().min(0).max(20),
  infants: z.number().int().min(0).max(10),
});

// ── Preferences Schema ───────────────────────────────────────────────────────

export const TravelInterestSchema = z.enum([
  "adventure",
  "culture",
  "food",
  "nature",
  "nightlife",
  "relaxation",
  "shopping",
  "history",
  "art",
  "sports",
  "wellness",
  "photography",
]);

export const MobilityNeedsSchema = z.enum([
  "none",
  "wheelchair",
  "limited_mobility",
  "stroller",
]);

export const DietaryRequirementSchema = z.enum([
  "none",
  "vegetarian",
  "vegan",
  "halal",
  "kosher",
  "gluten_free",
  "nut_free",
  "dairy_free",
]);

export const AccommodationStyleSchema = z.enum([
  "budget_hostel",
  "mid_range_hotel",
  "luxury_hotel",
  "boutique_hotel",
  "airbnb",
  "resort",
  "camping",
]);

export const TransportModeSchema = z.enum([
  "flight",
  "train",
  "bus",
  "car_rental",
  "taxi",
  "public_transit",
  "walking",
  "cycling",
]);

export const PacePreferenceSchema = z.enum(["relaxed", "moderate", "intensive"]);

/** Full travel preferences schema with cross-field validation */
export const TravelPreferencesSchema = z
  .object({
    destinations: z
      .array(z.string().min(2).max(100).trim())
      .min(1, "At least one destination required")
      .max(5, "Maximum 5 destinations allowed"),
    startDate: isoDateString,
    endDate: isoDateString,
    budget: BudgetSchema,
    travelers: TravelerConfigSchema,
    interests: z
      .array(TravelInterestSchema)
      .min(1, "Select at least one interest")
      .max(12),
    mobilityNeeds: MobilityNeedsSchema,
    dietaryRequirements: z.array(DietaryRequirementSchema).max(8),
    accommodationStyle: AccommodationStyleSchema,
    transportPreferences: z
      .array(TransportModeSchema)
      .min(1, "Select at least one transport mode"),
    pacePreference: PacePreferenceSchema,
  })
  .refine(
    (data) => {
      const start = new Date(data.startDate);
      const end = new Date(data.endDate);
      return end > start;
    },
    { message: "End date must be after start date", path: ["endDate"] },
  )
  .refine(
    (data) => {
      const start = new Date(data.startDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return start >= today;
    },
    { message: "Start date cannot be in the past", path: ["startDate"] },
  )
  .refine(
    (data) => {
      const start = new Date(data.startDate);
      const end = new Date(data.endDate);
      const diffDays = (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24);
      return diffDays <= 30;
    },
    { message: "Trip cannot exceed 30 days", path: ["endDate"] },
  );

/** Plan API request schema */
export const PlanRequestSchema = z.object({
  preferences: TravelPreferencesSchema,
  userId: z.string().max(128).optional(),
});

/** Places search schema */
export const PlacesSearchSchema = z.object({
  query: z.string().min(2, "Query too short").max(200).trim(),
  lat: z.number().min(-90).max(90).optional(),
  lng: z.number().min(-180).max(180).optional(),
  radius: z.number().min(100).max(50_000).optional(),
  type: z.string().max(50).optional(),
});

/** Chat message schema */
export const ChatMessageSchema = z.object({
  message: z.string().min(1, "Message cannot be empty").max(2000).trim(),
  itineraryId: z.string().max(128).optional(),
  conversationHistory: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().max(5000),
      }),
    )
    .max(20)
    .optional(),
});

// ── Inferred Types from Schemas ───────────────────────────────────────────────
export type ValidatedTravelPreferences = z.infer<typeof TravelPreferencesSchema>;
export type ValidatedPlanRequest = z.infer<typeof PlanRequestSchema>;
export type ValidatedPlacesSearch = z.infer<typeof PlacesSearchSchema>;
export type ValidatedChatMessage = z.infer<typeof ChatMessageSchema>;

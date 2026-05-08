/**
 * Unit tests for validation schemas.
 * Covers happy path, edge cases, and security boundary inputs.
 */
import { describe, it, expect } from "vitest";
import {
  TravelPreferencesSchema,
  PlanRequestSchema,
  PlacesSearchSchema,
  ChatMessageSchema,
} from "@/lib/validation/schemas";

// ── TravelPreferencesSchema ───────────────────────────────────────────────────

const validPreferences = {
  destinations: ["Tokyo, Japan"],
  startDate: "2026-12-01",
  endDate: "2026-12-08",
  budget: {
    total: 3000,
    currency: "USD",
    breakdown: { accommodation: 1050, transport: 750, food: 600, activities: 450, emergency: 150 },
  },
  travelers: { adults: 2, children: 0, infants: 0 },
  interests: ["culture", "food"],
  mobilityNeeds: "none",
  dietaryRequirements: ["none"],
  accommodationStyle: "mid_range_hotel",
  transportPreferences: ["flight", "public_transit"],
  pacePreference: "moderate",
};

describe("TravelPreferencesSchema", () => {
  it("accepts valid preferences", () => {
    const result = TravelPreferencesSchema.safeParse(validPreferences);
    expect(result.success).toBe(true);
  });

  it("rejects empty destinations array", () => {
    const result = TravelPreferencesSchema.safeParse({ ...validPreferences, destinations: [] });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toContain("At least one destination");
    }
  });

  it("rejects end date before start date", () => {
    const result = TravelPreferencesSchema.safeParse({
      ...validPreferences,
      startDate: "2026-12-08",
      endDate: "2026-12-01",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((i) => i.message.includes("End date"))).toBe(true);
    }
  });

  it("rejects budget below minimum", () => {
    const result = TravelPreferencesSchema.safeParse({
      ...validPreferences,
      budget: { ...validPreferences.budget, total: 50 },
    });
    expect(result.success).toBe(false);
  });

  it("rejects trip longer than 30 days", () => {
    const result = TravelPreferencesSchema.safeParse({
      ...validPreferences,
      startDate: "2026-12-01",
      endDate: "2027-02-01",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((i) => i.message.includes("30 days"))).toBe(true);
    }
  });

  it("rejects more than 5 destinations", () => {
    const result = TravelPreferencesSchema.safeParse({
      ...validPreferences,
      destinations: ["A", "B", "C", "D", "E", "F"],
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid interest value", () => {
    const result = TravelPreferencesSchema.safeParse({
      ...validPreferences,
      interests: ["invalid_interest"],
    });
    expect(result.success).toBe(false);
  });

  it("trims destination whitespace", () => {
    const result = TravelPreferencesSchema.safeParse({
      ...validPreferences,
      destinations: ["  Tokyo, Japan  "],
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.destinations[0]).toBe("Tokyo, Japan");
    }
  });
});

// ── PlacesSearchSchema ────────────────────────────────────────────────────────

describe("PlacesSearchSchema", () => {
  it("accepts valid query", () => {
    const result = PlacesSearchSchema.safeParse({ query: "Tokyo restaurants" });
    expect(result.success).toBe(true);
  });

  it("rejects query under 2 chars", () => {
    const result = PlacesSearchSchema.safeParse({ query: "a" });
    expect(result.success).toBe(false);
  });

  it("rejects query over 200 chars", () => {
    const result = PlacesSearchSchema.safeParse({ query: "x".repeat(201) });
    expect(result.success).toBe(false);
  });

  it("accepts optional location params", () => {
    const result = PlacesSearchSchema.safeParse({ query: "sushi", lat: 35.6762, lng: 139.6503 });
    expect(result.success).toBe(true);
  });

  it("rejects invalid lat/lng", () => {
    const result = PlacesSearchSchema.safeParse({ query: "sushi", lat: 200, lng: 0 });
    expect(result.success).toBe(false);
  });
});

// ── ChatMessageSchema ─────────────────────────────────────────────────────────

describe("ChatMessageSchema", () => {
  it("accepts valid message", () => {
    const result = ChatMessageSchema.safeParse({ message: "What should I pack?" });
    expect(result.success).toBe(true);
  });

  it("rejects empty message", () => {
    const result = ChatMessageSchema.safeParse({ message: "" });
    expect(result.success).toBe(false);
  });

  it("rejects message over 2000 chars", () => {
    const result = ChatMessageSchema.safeParse({ message: "x".repeat(2001) });
    expect(result.success).toBe(false);
  });

  it("trims whitespace from message", () => {
    const result = ChatMessageSchema.safeParse({ message: "  hello  " });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.message).toBe("hello");
    }
  });

  it("accepts optional itineraryId", () => {
    const result = ChatMessageSchema.safeParse({ message: "hello", itineraryId: "itin_abc123" });
    expect(result.success).toBe(true);
  });

  it("rejects conversation history over 20 messages", () => {
    const history = Array.from({ length: 21 }, (_, i) => ({ role: "user" as const, content: `msg ${i}` }));
    const result = ChatMessageSchema.safeParse({ message: "hello", conversationHistory: history });
    expect(result.success).toBe(false);
  });
});

// ── PlanRequestSchema ─────────────────────────────────────────────────────────

describe("PlanRequestSchema", () => {
  it("accepts valid plan request", () => {
    const result = PlanRequestSchema.safeParse({ preferences: validPreferences });
    expect(result.success).toBe(true);
  });

  it("accepts optional userId", () => {
    const result = PlanRequestSchema.safeParse({ preferences: validPreferences, userId: "user_123" });
    expect(result.success).toBe(true);
  });

  it("rejects userId over 128 chars", () => {
    const result = PlanRequestSchema.safeParse({ preferences: validPreferences, userId: "u".repeat(129) });
    expect(result.success).toBe(false);
  });
});

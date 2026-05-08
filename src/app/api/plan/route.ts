/**
 * POST /api/plan — AI trip plan generation endpoint.
 * Validates input, calls Gemini AI, saves to Firestore, returns itinerary.
 */
import { NextRequest } from "next/server";
import { checkRateLimit, parseJsonBody, successResponse, errorResponse } from "@/lib/security/middleware";
import { PlanRequestSchema } from "@/lib/validation/schemas";
import { generateTripPlan } from "@/lib/google/gemini";
import { saveItinerary } from "@/lib/google/firebase";
import type { PlanRequest, PlanResponse } from "@/types";

export async function POST(request: NextRequest) {
  // 1. Rate limiting
  const rateLimitResponse = checkRateLimit(request);
  if (rateLimitResponse) return rateLimitResponse;

  // 2. Parse request body
  const { data: body, error: parseError } = await parseJsonBody<PlanRequest>(request);
  if (parseError) return parseError;

  // 3. Validate with Zod schema
  const validation = PlanRequestSchema.safeParse(body);
  if (!validation.success) {
    return errorResponse(
      "VALIDATION_ERROR",
      validation.error.errors.map((e) => `${e.path.join(".")}: ${e.message}`).join("; "),
      400,
    );
  }

  const { preferences, userId } = validation.data;
  const startTime = Date.now();

  try {
    // 4. Generate itinerary with Gemini AI
    const itinerary = await generateTripPlan(preferences, userId);

    // 5. Persist to Firestore (non-blocking — we don't await to keep response fast)
    saveItinerary(itinerary).catch((err: unknown) => {
      console.error("Firestore save failed:", err);
    });

    // 6. Return success response
    const response: PlanResponse = {
      itinerary,
      processingTimeMs: Date.now() - startTime,
    };

    return successResponse(response, 201);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to generate trip plan";
    console.error("[/api/plan] Error:", message);
    return errorResponse("PLAN_GENERATION_FAILED", message, 500);
  }
}

export async function GET() {
  return errorResponse("METHOD_NOT_ALLOWED", "Use POST to generate a trip plan", 405);
}

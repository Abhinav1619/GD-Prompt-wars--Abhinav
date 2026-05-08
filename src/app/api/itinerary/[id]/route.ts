/**
 * GET /api/itinerary/[id] — Retrieve a saved itinerary from Firestore.
 * PATCH /api/itinerary/[id] — Trigger adaptive replanning for a specific day.
 */
import { NextRequest } from "next/server";
import { checkRateLimit, parseJsonBody, successResponse, errorResponse } from "@/lib/security/middleware";
import { getItinerary, updateItinerary } from "@/lib/google/firebase";
import { replanDay } from "@/lib/google/gemini";

interface RouteParams {
  params: { id: string };
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  const rateLimitResponse = checkRateLimit(request);
  if (rateLimitResponse) return rateLimitResponse;

  const { id } = params;
  if (!id || id.length > 128) {
    return errorResponse("INVALID_ID", "Invalid itinerary ID", 400);
  }

  try {
    const itinerary = await getItinerary(id);
    if (!itinerary) {
      return errorResponse("NOT_FOUND", `Itinerary ${id} not found`, 404);
    }
    return successResponse(itinerary);
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Failed to fetch itinerary";
    return errorResponse("FETCH_FAILED", msg, 500);
  }
}

/** PATCH: Trigger adaptive replanning for a specific day */
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  const rateLimitResponse = checkRateLimit(request);
  if (rateLimitResponse) return rateLimitResponse;

  const { id } = params;

  const { data: body, error: parseError } = await parseJsonBody<{
    dayNumber: number;
    reason: string;
  }>(request);
  if (parseError) return parseError;

  if (!body || typeof body.dayNumber !== "number" || typeof body.reason !== "string") {
    return errorResponse("VALIDATION_ERROR", "dayNumber (number) and reason (string) are required", 400);
  }

  if (body.reason.length > 500) {
    return errorResponse("VALIDATION_ERROR", "Reason must be under 500 characters", 400);
  }

  try {
    const currentItinerary = await getItinerary(id);
    if (!currentItinerary) {
      return errorResponse("NOT_FOUND", `Itinerary ${id} not found`, 404);
    }

    const updated = await replanDay(currentItinerary, body.dayNumber, body.reason);
    await updateItinerary(id, { days: updated.days, status: updated.status, updatedAt: updated.updatedAt });

    return successResponse(updated);
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Replanning failed";
    console.error("[/api/itinerary/[id]] PATCH Error:", msg);
    return errorResponse("REPLAN_FAILED", msg, 500);
  }
}

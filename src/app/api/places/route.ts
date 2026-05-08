/**
 * GET /api/places — Google Places search proxy.
 * Prevents exposing the API key on the client side.
 */
import { NextRequest } from "next/server";
import { checkRateLimit, successResponse, errorResponse } from "@/lib/security/middleware";
import { PlacesSearchSchema } from "@/lib/validation/schemas";
import { textSearchPlaces } from "@/lib/google/maps";

export async function GET(request: NextRequest) {
  // 1. Rate limiting
  const rateLimitResponse = checkRateLimit(request);
  if (rateLimitResponse) return rateLimitResponse;

  // 2. Parse and validate query params
  const { searchParams } = request.nextUrl;
  const rawParams = {
    query: searchParams.get("query") ?? "",
    lat: searchParams.get("lat") ? Number(searchParams.get("lat")) : undefined,
    lng: searchParams.get("lng") ? Number(searchParams.get("lng")) : undefined,
    radius: searchParams.get("radius") ? Number(searchParams.get("radius")) : undefined,
    type: searchParams.get("type") ?? undefined,
  };

  const validation = PlacesSearchSchema.safeParse(rawParams);
  if (!validation.success) {
    return errorResponse(
      "VALIDATION_ERROR",
      validation.error.errors[0]?.message ?? "Invalid query parameters",
      400,
    );
  }

  const { query, lat, lng } = validation.data;
  const location = lat !== undefined && lng !== undefined ? { lat, lng } : undefined;

  try {
    const places = await textSearchPlaces(query, location);
    return successResponse({ places, count: places.length });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Places search failed";
    console.error("[/api/places] Error:", msg);
    return errorResponse("PLACES_SEARCH_FAILED", msg, 500);
  }
}

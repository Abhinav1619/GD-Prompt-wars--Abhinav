/**
 * Google Maps & Places API utilities for NomadIQ.
 * Server-side proxy functions for Places API calls.
 */
import type { PlaceResult, GeoLocation } from "@/types";

const PLACES_BASE_URL = "https://maps.googleapis.com/maps/api/place";
const GEOCODING_BASE_URL = "https://maps.googleapis.com/maps/api/geocode";

function getMapsApiKey(): string {
  const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  if (!key) throw new Error("NEXT_PUBLIC_GOOGLE_MAPS_API_KEY is not set");
  return key;
}

// ── Places Search ─────────────────────────────────────────────────────────────

/**
 * Searches for nearby places using Google Places API.
 * Results are cached on the server to reduce API quota usage.
 */
export async function searchNearbyPlaces(
  location: GeoLocation,
  type: string,
  radius: number = 1500,
): Promise<PlaceResult[]> {
  const key = getMapsApiKey();
  const url = new URL(`${PLACES_BASE_URL}/nearbysearch/json`);
  url.searchParams.set("location", `${location.lat},${location.lng}`);
  url.searchParams.set("radius", radius.toString());
  url.searchParams.set("type", type);
  url.searchParams.set("key", key);

  const response = await fetch(url.toString(), {
    next: { revalidate: 3600 }, // Cache for 1 hour
  });

  if (!response.ok) {
    throw new Error(`Places API error: ${response.statusText}`);
  }

  const data = await response.json();

  if (data.status !== "OK" && data.status !== "ZERO_RESULTS") {
    throw new Error(`Places API returned status: ${data.status}`);
  }

  return (data.results ?? []).map(mapPlaceResult);
}

/**
 * Text-based place search using Google Places API.
 */
export async function textSearchPlaces(
  query: string,
  location?: GeoLocation,
): Promise<PlaceResult[]> {
  const key = getMapsApiKey();
  const url = new URL(`${PLACES_BASE_URL}/textsearch/json`);
  url.searchParams.set("query", query);
  url.searchParams.set("key", key);

  if (location) {
    url.searchParams.set("location", `${location.lat},${location.lng}`);
    url.searchParams.set("radius", "5000");
  }

  const response = await fetch(url.toString(), {
    next: { revalidate: 3600 },
  });

  if (!response.ok) throw new Error(`Places text search error: ${response.statusText}`);

  const data = await response.json();
  return (data.results ?? []).map(mapPlaceResult);
}

/**
 * Fetches detailed information for a specific place by Place ID.
 */
export async function getPlaceDetails(placeId: string): Promise<PlaceResult | null> {
  const key = getMapsApiKey();
  const url = new URL(`${PLACES_BASE_URL}/details/json`);
  url.searchParams.set("place_id", placeId);
  url.searchParams.set("fields", "place_id,name,formatted_address,geometry,rating,user_ratings_total,price_level,photos,types,opening_hours");
  url.searchParams.set("key", key);

  const response = await fetch(url.toString(), {
    next: { revalidate: 7200 },
  });

  if (!response.ok) return null;
  const data = await response.json();
  if (data.status !== "OK") return null;
  return mapPlaceResult(data.result);
}

// ── Geocoding ─────────────────────────────────────────────────────────────────

/**
 * Converts a place name to geographic coordinates using Geocoding API.
 */
export async function geocodeAddress(address: string): Promise<GeoLocation | null> {
  const key = getMapsApiKey();
  const url = new URL(`${GEOCODING_BASE_URL}/json`);
  url.searchParams.set("address", address);
  url.searchParams.set("key", key);

  const response = await fetch(url.toString(), {
    next: { revalidate: 86400 }, // Cache for 24 hours
  });

  if (!response.ok) return null;
  const data = await response.json();
  if (data.status !== "OK" || !data.results?.length) return null;

  const result = data.results[0];
  return {
    lat: result.geometry.location.lat,
    lng: result.geometry.location.lng,
    address: result.formatted_address,
  };
}

// ── Photo URL Builder ─────────────────────────────────────────────────────────

/**
 * Constructs a Google Places photo URL from a photo reference.
 */
export function buildPhotoUrl(photoReference: string, maxWidth: number = 800): string {
  const key = getMapsApiKey();
  return `${PLACES_BASE_URL}/photo?maxwidth=${maxWidth}&photo_reference=${photoReference}&key=${key}`;
}

// ── Mapper ────────────────────────────────────────────────────────────────────

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapPlaceResult(raw: any): PlaceResult {
  return {
    placeId: raw.place_id ?? "",
    name: raw.name ?? "",
    address: raw.formatted_address ?? raw.vicinity ?? "",
    location: {
      lat: raw.geometry?.location?.lat ?? 0,
      lng: raw.geometry?.location?.lng ?? 0,
    },
    rating: raw.rating,
    totalRatings: raw.user_ratings_total,
    priceLevel: raw.price_level,
    photoUrl: raw.photos?.[0]?.photo_reference
      ? buildPhotoUrl(raw.photos[0].photo_reference)
      : undefined,
    types: raw.types ?? [],
    openNow: raw.opening_hours?.open_now,
  };
}

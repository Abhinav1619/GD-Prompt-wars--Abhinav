/**
 * POST /api/chat — AI travel assistant chat endpoint.
 * Maintains conversation context and provides intelligent travel advice.
 */
import { NextRequest } from "next/server";
import { checkRateLimit, parseJsonBody, successResponse, errorResponse } from "@/lib/security/middleware";
import { ChatMessageSchema } from "@/lib/validation/schemas";
import { travelAssistantChat } from "@/lib/google/gemini";
import { getItinerary } from "@/lib/google/firebase";
import { generateMessageId } from "@/lib/utils/id";
import type { ChatMessage } from "@/types";

interface ChatRequestBody {
  message: string;
  itineraryId?: string;
  conversationHistory?: Pick<ChatMessage, "role" | "content">[];
}

export async function POST(request: NextRequest) {
  // 1. Rate limit — chat gets tighter limits via shared store
  const rateLimitResponse = checkRateLimit(request);
  if (rateLimitResponse) return rateLimitResponse;

  // 2. Parse body
  const { data: body, error: parseError } = await parseJsonBody<ChatRequestBody>(request);
  if (parseError) return parseError;

  // 3. Validate
  const validation = ChatMessageSchema.safeParse(body);
  if (!validation.success) {
    return errorResponse(
      "VALIDATION_ERROR",
      validation.error.errors[0]?.message ?? "Invalid request",
      400,
    );
  }

  const { message, itineraryId, conversationHistory = [] } = validation.data;

  try {
    // 4. Optionally load itinerary context from Firestore
    const itinerary = itineraryId ? await getItinerary(itineraryId) : null;

    // 5. Get AI response
    const aiReply = await travelAssistantChat(message, itinerary, conversationHistory);

    // 6. Return formatted response
    const responseMessage: ChatMessage = {
      id: generateMessageId(),
      role: "assistant",
      content: aiReply,
      timestamp: new Date().toISOString(),
    };

    return successResponse(responseMessage);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Chat request failed";
    console.error("[/api/chat] Error:", message);
    return errorResponse("CHAT_FAILED", message, 500);
  }
}

"use client";

/**
 * Custom hook for the AI travel assistant chat.
 * Manages conversation history, streaming state, and API calls.
 */
import { useState, useCallback, useRef } from "react";
import type { ChatMessage, Itinerary } from "@/types";
import { generateMessageId } from "@/lib/utils/id";

interface UseChatReturn {
  messages: ChatMessage[];
  isTyping: boolean;
  error: string | null;
  sendMessage: (content: string) => Promise<void>;
  clearChat: () => void;
}

export function useChat(itinerary: Itinerary | null): UseChatReturn {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: generateMessageId(),
      role: "assistant",
      content:
        "Hi! I'm your NomadIQ AI travel assistant 🌍 I can help you with local tips, restaurant recommendations, hidden gems, and any questions about your trip. What would you like to know?",
      timestamp: new Date().toISOString(),
    },
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Keep a ref to latest messages for use inside async callbacks
  const messagesRef = useRef(messages);
  messagesRef.current = messages;

  const sendMessage = useCallback(
    async (content: string) => {
      if (!content.trim() || isTyping) return;
      setError(null);

      const userMessage: ChatMessage = {
        id: generateMessageId(),
        role: "user",
        content: content.trim(),
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, userMessage]);
      setIsTyping(true);

      try {
        // Build trimmed history (last 10 messages to stay within token limits)
        const history = messagesRef.current.slice(-10).map((m) => ({
          role: m.role,
          content: m.content,
        }));

        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: content.trim(),
            itineraryId: itinerary?.id,
            conversationHistory: history,
          }),
        });

        const json = await response.json();
        if (!response.ok || !json.success) {
          throw new Error(json.error?.message ?? "Chat request failed");
        }

        setMessages((prev) => [...prev, json.data as ChatMessage]);
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Failed to get response";
        setError(msg);
        // Add error message to chat for UX
        setMessages((prev) => [
          ...prev,
          {
            id: generateMessageId(),
            role: "assistant",
            content: "Sorry, I had trouble responding. Please try again.",
            timestamp: new Date().toISOString(),
          },
        ]);
      } finally {
        setIsTyping(false);
      }
    },
    [isTyping, itinerary],
  );

  const clearChat = useCallback(() => {
    setMessages([
      {
        id: generateMessageId(),
        role: "assistant",
        content: "Chat cleared. How can I help with your travel plans?",
        timestamp: new Date().toISOString(),
      },
    ]);
    setError(null);
  }, []);

  return { messages, isTyping, error, sendMessage, clearChat };
}

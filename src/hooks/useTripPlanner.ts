"use client";

/**
 * Custom hook for generating AI trip plans.
 * Manages loading state, error handling, and API communication.
 */
import { useState, useCallback } from "react";
import type { Itinerary, TravelPreferences, LoadingState } from "@/types";

interface UseTripPlannerReturn {
  itinerary: Itinerary | null;
  loadingState: LoadingState;
  error: string | null;
  generatePlan: (preferences: TravelPreferences) => Promise<void>;
  resetPlan: () => void;
  replanDay: (dayNumber: number, reason: string) => Promise<void>;
}

const LOADING_MESSAGES = [
  "Analyzing your preferences...",
  "Consulting Google Gemini AI...",
  "Building your itinerary...",
  "Finding hidden gems...",
  "Optimizing your budget...",
  "Almost ready...",
];

export function useTripPlanner(): UseTripPlannerReturn {
  const [itinerary, setItinerary] = useState<Itinerary | null>(null);
  const [loadingState, setLoadingState] = useState<LoadingState>({ isLoading: false });
  const [error, setError] = useState<string | null>(null);

  /** Cycles through loading messages to give user feedback during AI generation */
  const startLoadingCycle = useCallback(() => {
    let msgIndex = 0;
    setLoadingState({ isLoading: true, message: LOADING_MESSAGES[0], progress: 5 });

    const interval = setInterval(() => {
      msgIndex = Math.min(msgIndex + 1, LOADING_MESSAGES.length - 1);
      const progress = Math.min(10 + msgIndex * 15, 85);
      setLoadingState({
        isLoading: true,
        message: LOADING_MESSAGES[msgIndex],
        progress,
      });
    }, 2500);

    return () => clearInterval(interval);
  }, []);

  const generatePlan = useCallback(
    async (preferences: TravelPreferences) => {
      setError(null);
      const stopCycle = startLoadingCycle();

      try {
        const response = await fetch("/api/plan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ preferences }),
        });

        const json = await response.json();

        if (!response.ok || !json.success) {
          throw new Error(json.error?.message ?? "Failed to generate plan");
        }

        setItinerary(json.data.itinerary);
        setLoadingState({ isLoading: false, progress: 100 });
      } catch (err) {
        const message = err instanceof Error ? err.message : "An unexpected error occurred";
        setError(message);
        setLoadingState({ isLoading: false });
      } finally {
        stopCycle();
      }
    },
    [startLoadingCycle],
  );

  const replanDay = useCallback(
    async (dayNumber: number, reason: string) => {
      if (!itinerary) return;
      setError(null);
      setLoadingState({ isLoading: true, message: `Replanning day ${dayNumber}...` });

      try {
        const response = await fetch(`/api/itinerary/${itinerary.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ dayNumber, reason }),
        });

        const json = await response.json();
        if (!response.ok || !json.success) {
          throw new Error(json.error?.message ?? "Replanning failed");
        }
        setItinerary(json.data);
      } catch (err) {
        const message = err instanceof Error ? err.message : "Replanning failed";
        setError(message);
      } finally {
        setLoadingState({ isLoading: false });
      }
    },
    [itinerary],
  );

  const resetPlan = useCallback(() => {
    setItinerary(null);
    setError(null);
    setLoadingState({ isLoading: false });
  }, []);

  return { itinerary, loadingState, error, generatePlan, resetPlan, replanDay };
}

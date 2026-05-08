"use client";

/**
 * /plan — Trip planning page.
 * Shows the form and live loading state; redirects to itinerary on success.
 */
import { useState } from "react";
import Link from "next/link";
import { TripPlannerForm } from "@/components/planning/TripPlannerForm";
import { ItineraryDayCard } from "@/components/itinerary/ItineraryDayCard";
import { ScoreCard } from "@/components/itinerary/ScoreCard";
import { ChatAssistant } from "@/components/itinerary/ChatAssistant";
import { useTripPlanner } from "@/hooks/useTripPlanner";
import { formatCurrency, formatDate, getTripDuration } from "@/lib/utils/format";
import type { TravelPreferences } from "@/types";
import styles from "./page.module.css";

export default function PlanPage() {
  const { itinerary, loadingState, error, generatePlan, resetPlan, replanDay } = useTripPlanner();
  const [activeTab, setActiveTab] = useState<"itinerary" | "chat">("itinerary");

  const handleSubmit = async (preferences: TravelPreferences) => {
    await generatePlan(preferences);
  };

  // ── Loading State ──
  if (loadingState.isLoading) {
    return (
      <div className={styles.loadingScreen} role="status" aria-live="polite" aria-label="Generating your trip plan">
        <div className={styles.loadingCard}>
          <div className={styles.loadingIcon} aria-hidden="true">✈</div>
          <h2 className={styles.loadingTitle}>Building Your Perfect Trip</h2>
          <p className={styles.loadingMsg}>{loadingState.message ?? "Please wait..."}</p>
          <div className={styles.progressBar} role="progressbar" aria-valuenow={loadingState.progress ?? 0} aria-valuemin={0} aria-valuemax={100}>
            <div className={styles.progressFill} style={{ width: `${loadingState.progress ?? 0}%` }} />
          </div>
          <p className={styles.progressPct}>{loadingState.progress ?? 0}%</p>
        </div>
      </div>
    );
  }

  // ── Itinerary View ──
  if (itinerary) {
    const nights = getTripDuration(itinerary.preferences.startDate, itinerary.preferences.endDate);
    return (
      <div className={styles.page}>
        {/* Nav */}
        <nav className={styles.nav} aria-label="Page navigation">
          <div className={`container ${styles.navInner}`}>
            <Link href="/" className={styles.logo} aria-label="NomadIQ home">✈ <span className="gradient-text">NomadIQ</span></Link>
            <button className="btn btn-ghost btn-sm" onClick={resetPlan}>← New Plan</button>
          </div>
        </nav>

        <div className="container" style={{ paddingTop: "var(--space-8)", paddingBottom: "var(--space-16)" }}>
          {/* Trip Header */}
          <header className={styles.tripHeader}>
            <div className={styles.tripMeta}>
              <span className="badge badge-primary">✨ AI Generated</span>
              <h1 className={styles.tripTitle}>
                {itinerary.preferences.destinations.join(" & ")}
              </h1>
              <p className={styles.tripDates}>
                <time dateTime={itinerary.preferences.startDate}>{formatDate(itinerary.preferences.startDate)}</time>
                {" — "}
                <time dateTime={itinerary.preferences.endDate}>{formatDate(itinerary.preferences.endDate)}</time>
                <span className={styles.tripNights}> · {nights} night{nights !== 1 ? "s" : ""}</span>
              </p>
            </div>
            <div className={styles.tripStats}>
              <div className={styles.tripStat}>
                <span className={styles.tripStatVal}>{formatCurrency(itinerary.summary.totalEstimatedCost, itinerary.preferences.budget.currency)}</span>
                <span className={styles.tripStatLbl}>Est. Total</span>
              </div>
              <div className={styles.tripStat}>
                <span className={styles.tripStatVal}>{itinerary.summary.totalActivities || itinerary.days.reduce((s, d) => s + d.activities.length, 0)}</span>
                <span className={styles.tripStatLbl}>Activities</span>
              </div>
              <div className={styles.tripStat}>
                <span className={styles.tripStatVal}>{itinerary.scores.overallScore}</span>
                <span className={styles.tripStatLbl}>AI Score</span>
              </div>
            </div>
          </header>

          {/* Highlights */}
          {itinerary.summary.topHighlights.length > 0 && (
            <div className={styles.highlights} role="list" aria-label="Trip highlights">
              {itinerary.summary.topHighlights.map((h) => (
                <div key={h} className="badge badge-gold" role="listitem">⭐ {h}</div>
              ))}
            </div>
          )}

          {/* Tabs */}
          <div className={styles.tabs} role="tablist" aria-label="View options">
            <button
              role="tab"
              aria-selected={activeTab === "itinerary"}
              aria-controls="itinerary-panel"
              className={`${styles.tab} ${activeTab === "itinerary" ? styles.tabActive : ""}`}
              onClick={() => setActiveTab("itinerary")}
            >
              🗺 Itinerary
            </button>
            <button
              role="tab"
              aria-selected={activeTab === "chat"}
              aria-controls="chat-panel"
              className={`${styles.tab} ${activeTab === "chat" ? styles.tabActive : ""}`}
              onClick={() => setActiveTab("chat")}
            >
              💬 AI Assistant
            </button>
          </div>

          <div className={styles.layout}>
            {/* Main Content */}
            <div
              id="itinerary-panel"
              role="tabpanel"
              aria-label="Itinerary"
              hidden={activeTab !== "itinerary"}
              className={styles.main}
            >
              {itinerary.days.map((day) => (
                <ItineraryDayCard
                  key={day.dayNumber}
                  day={day}
                  currency={itinerary.preferences.budget.currency}
                  onReplan={replanDay}
                  isReplanning={loadingState.isLoading}
                />
              ))}
            </div>

            <div
              id="chat-panel"
              role="tabpanel"
              aria-label="AI Chat Assistant"
              hidden={activeTab !== "chat"}
              className={styles.main}
            >
              <ChatAssistant itinerary={itinerary} />
            </div>

            {/* Sidebar */}
            <aside className={styles.sidebar} aria-label="Trip scores and summary">
              <ScoreCard scores={itinerary.scores} />

              {/* Budget Breakdown */}
              <div className="card" style={{ marginTop: "var(--space-6)" }}>
                <h3 style={{ marginBottom: "var(--space-4)", fontSize: "var(--font-size-base)", fontWeight: 700 }}>💰 Budget Breakdown</h3>
                {Object.entries(itinerary.preferences.budget.breakdown).map(([key, val]) => (
                  <div key={key} style={{ display: "flex", justifyContent: "space-between", padding: "var(--space-2) 0", borderBottom: "var(--border-subtle)", fontSize: "var(--font-size-sm)" }}>
                    <span style={{ color: "var(--text-secondary)", textTransform: "capitalize" }}>{key}</span>
                    <span style={{ fontWeight: 600 }}>{formatCurrency(val as number, itinerary.preferences.budget.currency)}</span>
                  </div>
                ))}
              </div>

              {/* Packing Tips */}
              {itinerary.summary.packingTips.length > 0 && (
                <div className="card" style={{ marginTop: "var(--space-6)" }}>
                  <h3 style={{ marginBottom: "var(--space-4)", fontSize: "var(--font-size-base)", fontWeight: 700 }}>🎒 Packing Tips</h3>
                  <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
                    {itinerary.summary.packingTips.map((tip, i) => (
                      <li key={i} style={{ fontSize: "var(--font-size-sm)", color: "var(--text-secondary)", paddingLeft: "var(--space-5)", position: "relative" }}>
                        <span style={{ position: "absolute", left: 0 }}>✓</span>{tip}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </aside>
          </div>
        </div>
      </div>
    );
  }

  // ── Form View ──
  return (
    <div className={`hero-bg ${styles.page}`}>
      <nav className={styles.nav} aria-label="Page navigation">
        <div className={`container ${styles.navInner}`}>
          <Link href="/" className={styles.logo} aria-label="NomadIQ home">✈ <span className="gradient-text">NomadIQ</span></Link>
        </div>
      </nav>

      <div className={`container ${styles.formContainer}`}>
        <div className={styles.formHeader}>
          <span className="badge badge-primary">🤖 Powered by Google Gemini</span>
          <h1 className={styles.formTitle}>Plan Your <span className="gradient-text">Perfect Trip</span></h1>
          <p style={{ color: "var(--text-secondary)", maxWidth: 480, textAlign: "center" }}>
            Fill in your preferences and our AI will generate a complete, personalized itinerary in seconds.
          </p>
        </div>

        {error && (
          <div className={styles.errorBanner} role="alert" aria-live="assertive">
            <span aria-hidden="true">⚠️</span> {error}
          </div>
        )}

        <div className="card" style={{ maxWidth: 720, width: "100%", margin: "0 auto" }}>
          <TripPlannerForm onSubmit={handleSubmit} isLoading={loadingState.isLoading} />
        </div>
      </div>
    </div>
  );
}

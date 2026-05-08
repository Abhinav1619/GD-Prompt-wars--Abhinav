"use client";

/**
 * ItineraryDayCard — Displays a single day's activities in a timeline format.
 * Supports inline replan trigger for adaptive AI updates.
 */
import { useState } from "react";
import type { ItineraryDay } from "@/types";
import { formatCurrency, formatDuration, formatDate } from "@/lib/utils/format";
import styles from "./ItineraryDayCard.module.css";

interface ItineraryDayCardProps {
  day: ItineraryDay;
  currency: string;
  onReplan?: (dayNumber: number, reason: string) => void;
  isReplanning?: boolean;
}

const CATEGORY_ICONS: Record<string, string> = {
  attraction: "🏛", restaurant: "🍽", cafe: "☕", accommodation: "🏨",
  transport: "🚌", shopping: "🛍", entertainment: "🎭", nature: "🌿",
  cultural: "🎨", wellness: "🧘",
};

export function ItineraryDayCard({ day, currency, onReplan, isReplanning }: ItineraryDayCardProps) {
  const [showReplan, setShowReplan] = useState(false);
  const [replanReason, setReplanReason] = useState("");
  const [expanded, setExpanded] = useState(true);

  const handleReplan = () => {
    if (!replanReason.trim() || !onReplan) return;
    onReplan(day.dayNumber, replanReason.trim());
    setShowReplan(false);
    setReplanReason("");
  };

  return (
    <article className={styles.card} aria-labelledby={`day-${day.dayNumber}-heading`}>
      {/* Day Header */}
      <div className={styles.header}>
        <div className={styles.dayBadge} aria-hidden="true">Day {day.dayNumber}</div>
        <div className={styles.headerContent}>
          <h3 id={`day-${day.dayNumber}-heading`} className={styles.theme}>{day.theme}</h3>
          <time dateTime={day.date} className={styles.date}>{formatDate(day.date, "EEEE, MMMM d")}</time>
        </div>
        <div className={styles.headerActions}>
          <span className={styles.dayBudget}>{formatCurrency(day.estimatedCost, currency)}</span>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => setExpanded(!expanded)}
            aria-expanded={expanded}
            aria-controls={`day-${day.dayNumber}-content`}
          >
            {expanded ? "▲ Collapse" : "▼ Expand"}
          </button>
        </div>
      </div>

      {/* Collapsible Content */}
      {expanded && (
        <div id={`day-${day.dayNumber}-content`} className={styles.content}>
          {/* Activities Timeline */}
          <ol className={styles.timeline} aria-label={`Day ${day.dayNumber} activities`}>
            {day.activities.map((activity, idx) => (
              <li key={activity.id} className={styles.timelineItem}>
                <div className={styles.timelineConnector} aria-hidden="true">
                  <span className={styles.timelineDot} />
                  {idx < day.activities.length - 1 && <span className={styles.timelineLine} />}
                </div>
                <div className={styles.activityCard}>
                  <div className={styles.activityHeader}>
                    <span className={styles.activityIcon} aria-hidden="true">
                      {CATEGORY_ICONS[activity.category] ?? "📍"}
                    </span>
                    <div className={styles.activityMeta}>
                      <div className={styles.activityName}>
                        {activity.name}
                        {activity.isHiddenGem && (
                          <span className="badge badge-gold" style={{ marginLeft: "var(--space-2)" }} aria-label="Hidden gem">
                            💎 Hidden Gem
                          </span>
                        )}
                      </div>
                      <div className={styles.activityDetails}>
                        <time className={styles.activityTime}>
                          {activity.startTime} – {activity.endTime}
                        </time>
                        <span aria-hidden="true">·</span>
                        <span>{formatDuration(activity.durationMinutes)}</span>
                        <span aria-hidden="true">·</span>
                        <span className={styles.activityCost}>
                          {formatCurrency(activity.estimatedCost, currency)}
                        </span>
                        {activity.rating && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span aria-label={`Rated ${activity.rating} out of 5`}>⭐ {activity.rating}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  <p className={styles.activityDesc}>{activity.description}</p>

                  {/* Tags */}
                  {activity.tags.length > 0 && (
                    <div className={styles.tags} aria-label="Activity tags">
                      {activity.tags.map((tag) => (
                        <span key={tag} className="badge badge-secondary">{tag}</span>
                      ))}
                    </div>
                  )}

                  {/* Accessibility Info */}
                  {activity.accessibilityInfo?.wheelchairAccessible && (
                    <div className={styles.accessibility}>
                      <span aria-label="Wheelchair accessible">♿ Wheelchair accessible</span>
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ol>

          {/* Accommodation */}
          <div className={styles.accommodation}>
            <h4 className={styles.sectionTitle}>🏨 Tonight&apos;s Stay</h4>
            <div className={styles.accomCard}>
              <div className={styles.accomInfo}>
                <span className={styles.accomName}>{day.accommodation.name}</span>
                <span className={styles.accomAddr}>{day.accommodation.address}</span>
              </div>
              <div className={styles.accomMeta}>
                {day.accommodation.rating && (
                  <span aria-label={`Rated ${day.accommodation.rating}`}>⭐ {day.accommodation.rating}</span>
                )}
                <span className={styles.accomPrice}>
                  {formatCurrency(day.accommodation.pricePerNight, currency)}/night
                </span>
              </div>
            </div>
          </div>

          {/* Tips */}
          {day.tips.length > 0 && (
            <div className={styles.tips}>
              <h4 className={styles.sectionTitle}>💡 Local Tips</h4>
              <ul className={styles.tipsList}>
                {day.tips.map((tip, i) => <li key={i}>{tip}</li>)}
              </ul>
            </div>
          )}

          {/* Adaptive Replan */}
          {onReplan && (
            <div className={styles.replanSection}>
              {!showReplan ? (
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => setShowReplan(true)}
                  aria-label={`Replan day ${day.dayNumber} with AI`}
                >
                  🔄 AI Replan This Day
                </button>
              ) : (
                <div className={styles.replanForm} role="form" aria-label="Replan day form">
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Why replan? e.g. 'It's raining' or 'Budget too high'"
                    value={replanReason}
                    onChange={(e) => setReplanReason(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleReplan()}
                    maxLength={200}
                    aria-label="Reason for replanning"
                    autoFocus
                  />
                  <div className={styles.replanActions}>
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={handleReplan}
                      disabled={!replanReason.trim() || isReplanning}
                      aria-busy={isReplanning}
                    >
                      {isReplanning ? <span className="spinner" aria-hidden="true" /> : "✨ Replan"}
                    </button>
                    <button className="btn btn-ghost btn-sm" onClick={() => setShowReplan(false)}>
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </article>
  );
}

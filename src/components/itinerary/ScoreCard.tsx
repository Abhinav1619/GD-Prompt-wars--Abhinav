"use client";

/**
 * ScoreCard — Displays Travel Confidence, Budget Efficiency,
 * and other AI-generated scores in an animated card format.
 */
import type { TravelScores } from "@/types";
import { scoreToLabel } from "@/lib/utils/format";
import styles from "./ScoreCard.module.css";

interface ScoreCardProps {
  scores: TravelScores;
}

const SCORE_ITEMS = [
  { key: "confidenceScore" as const, label: "Travel Confidence", icon: "🎯", description: "How well the plan matches your preferences" },
  { key: "budgetEfficiencyScore" as const, label: "Budget Efficiency", icon: "💰", description: "Value-for-money rating" },
  { key: "crowdAvoidanceScore" as const, label: "Crowd Avoidance", icon: "🧘", description: "How well crowds are minimized" },
  { key: "accessibilityScore" as const, label: "Accessibility", icon: "♿", description: "Accessibility rating for this plan" },
];

function ScoreBar({ value, label }: { value: number; label: string }) {
  const { colorClass } = scoreToLabel(value);
  return (
    <div className={styles.scoreRow} aria-label={`${label}: ${value} out of 100`}>
      <div className={styles.scoreBarBg} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
        <div
          className={`${styles.scoreBarFill} ${colorClass}`}
          style={{ width: `${value}%` }}
        />
      </div>
      <span className={`${styles.scoreValue} ${colorClass}`}>{value}</span>
    </div>
  );
}

export function ScoreCard({ scores }: ScoreCardProps) {
  const overall = scoreToLabel(scores.overallScore);

  return (
    <section className={`card-brand ${styles.card}`} aria-labelledby="scores-heading">
      <div className={styles.header}>
        <div>
          <h2 id="scores-heading" className={styles.title}>AI Travel Scores</h2>
          <p className={styles.subtitle}>Powered by Google Gemini Analysis</p>
        </div>
        <div className={styles.overallBadge} aria-label={`Overall score: ${scores.overallScore} — ${overall.label}`}>
          <span className={styles.overallValue}>{scores.overallScore}</span>
          <span className={`${styles.overallLabel} ${overall.colorClass}`}>{overall.label}</span>
        </div>
      </div>

      <div className={styles.scoreList} role="list">
        {SCORE_ITEMS.map(({ key, label, icon, description }) => (
          <div key={key} className={styles.scoreItem} role="listitem">
            <div className={styles.scoreItemHeader}>
              <span className={styles.scoreIcon} aria-hidden="true">{icon}</span>
              <div className={styles.scoreItemMeta}>
                <span className={styles.scoreLabel}>{label}</span>
                <span className={styles.scoreDesc}>{description}</span>
              </div>
            </div>
            <ScoreBar value={scores[key]} label={label} />
          </div>
        ))}
      </div>
    </section>
  );
}

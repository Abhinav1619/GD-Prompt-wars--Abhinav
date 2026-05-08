"use client";

/**
 * TripPlannerForm — Multi-step form for collecting travel preferences.
 * Fully accessible with ARIA live regions and keyboard navigation.
 */
import { useState, useId } from "react";
import type { TravelPreferences, TravelInterest, TransportMode } from "@/types";
import styles from "./TripPlannerForm.module.css";

interface TripPlannerFormProps {
  onSubmit: (preferences: TravelPreferences) => void;
  isLoading: boolean;
}

const INTERESTS: { value: TravelInterest; label: string; emoji: string }[] = [
  { value: "adventure", label: "Adventure", emoji: "🧗" },
  { value: "culture", label: "Culture", emoji: "🏛" },
  { value: "food", label: "Food & Drink", emoji: "🍜" },
  { value: "nature", label: "Nature", emoji: "🌿" },
  { value: "history", label: "History", emoji: "📜" },
  { value: "art", label: "Art", emoji: "🎨" },
  { value: "relaxation", label: "Relaxation", emoji: "🧘" },
  { value: "shopping", label: "Shopping", emoji: "🛍" },
  { value: "nightlife", label: "Nightlife", emoji: "🎉" },
  { value: "wellness", label: "Wellness", emoji: "💆" },
  { value: "photography", label: "Photography", emoji: "📷" },
  { value: "sports", label: "Sports", emoji: "⚽" },
];

const TRANSPORT_MODES: { value: TransportMode; label: string }[] = [
  { value: "flight", label: "✈ Flight" },
  { value: "train", label: "🚂 Train" },
  { value: "bus", label: "🚌 Bus" },
  { value: "car_rental", label: "🚗 Car Rental" },
  { value: "public_transit", label: "🚇 Public Transit" },
  { value: "taxi", label: "🚕 Taxi/Rideshare" },
  { value: "walking", label: "🚶 Walking" },
  { value: "cycling", label: "🚲 Cycling" },
];

const getTomorrowDate = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split("T")[0];
};

const getDefaultEndDate = () => {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  return d.toISOString().split("T")[0];
};

export function TripPlannerForm({ onSubmit, isLoading }: TripPlannerFormProps) {
  const formId = useId();
  const [destination, setDestination] = useState("");
  const [startDate, setStartDate] = useState(getTomorrowDate());
  const [endDate, setEndDate] = useState(getDefaultEndDate());
  const [budget, setBudget] = useState(2000);
  const [currency, setCurrency] = useState("USD");
  const [adults, setAdults] = useState(2);
  const [selectedInterests, setSelectedInterests] = useState<TravelInterest[]>(["culture", "food"]);
  const [selectedTransport, setSelectedTransport] = useState<TransportMode[]>(["flight", "public_transit"]);
  const [accommodationStyle, setAccommodationStyle] = useState<TravelPreferences["accommodationStyle"]>("mid_range_hotel");
  const [pacePreference, setPacePreference] = useState<TravelPreferences["pacePreference"]>("moderate");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const toggleInterest = (interest: TravelInterest) => {
    setSelectedInterests((prev) =>
      prev.includes(interest) ? prev.filter((i) => i !== interest) : [...prev, interest],
    );
  };

  const toggleTransport = (mode: TransportMode) => {
    setSelectedTransport((prev) =>
      prev.includes(mode) ? prev.filter((m) => m !== mode) : [...prev, mode],
    );
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!destination.trim()) newErrors.destination = "Please enter a destination";
    if (!startDate) newErrors.startDate = "Please select a start date";
    if (!endDate) newErrors.endDate = "Please select an end date";
    if (new Date(endDate) <= new Date(startDate)) newErrors.endDate = "End date must be after start date";
    if (budget < 100) newErrors.budget = "Minimum budget is 100";
    if (selectedInterests.length === 0) newErrors.interests = "Select at least one interest";
    if (selectedTransport.length === 0) newErrors.transport = "Select at least one transport mode";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const preferences: TravelPreferences = {
      destinations: [destination.trim()],
      startDate,
      endDate,
      budget: {
        total: budget,
        currency,
        breakdown: {
          accommodation: Math.round(budget * 0.35),
          transport: Math.round(budget * 0.25),
          food: Math.round(budget * 0.20),
          activities: Math.round(budget * 0.15),
          emergency: Math.round(budget * 0.05),
        },
      },
      travelers: { adults, children: 0, infants: 0 },
      interests: selectedInterests,
      mobilityNeeds: "none",
      dietaryRequirements: ["none"],
      accommodationStyle,
      transportPreferences: selectedTransport,
      pacePreference,
    };

    onSubmit(preferences);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={styles.form}
      noValidate
      aria-label="Trip planning form"
    >
      {/* Destination */}
      <div className="form-group">
        <label htmlFor={`${formId}-destination`} className="form-label">
          🌍 Where do you want to go? <span aria-hidden="true">*</span>
        </label>
        <input
          id={`${formId}-destination`}
          type="text"
          className="form-input"
          placeholder="e.g. Tokyo, Japan or Paris, France"
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
          required
          aria-required="true"
          aria-describedby={errors.destination ? `${formId}-dest-error` : undefined}
          aria-invalid={!!errors.destination}
          maxLength={100}
        />
        {errors.destination && (
          <span id={`${formId}-dest-error`} className="form-error" role="alert">
            {errors.destination}
          </span>
        )}
      </div>

      {/* Dates */}
      <div className={styles.dateRow}>
        <div className="form-group">
          <label htmlFor={`${formId}-start`} className="form-label">📅 Start Date</label>
          <input
            id={`${formId}-start`}
            type="date"
            className="form-input"
            value={startDate}
            min={getTomorrowDate()}
            onChange={(e) => setStartDate(e.target.value)}
            required
            aria-required="true"
          />
        </div>
        <div className="form-group">
          <label htmlFor={`${formId}-end`} className="form-label">📅 End Date</label>
          <input
            id={`${formId}-end`}
            type="date"
            className="form-input"
            value={endDate}
            min={startDate}
            onChange={(e) => setEndDate(e.target.value)}
            required
            aria-required="true"
            aria-describedby={errors.endDate ? `${formId}-end-error` : undefined}
            aria-invalid={!!errors.endDate}
          />
          {errors.endDate && (
            <span id={`${formId}-end-error`} className="form-error" role="alert">
              {errors.endDate}
            </span>
          )}
        </div>
      </div>

      {/* Budget */}
      <div className="form-group">
        <label htmlFor={`${formId}-budget`} className="form-label">
          💰 Total Budget: <strong>{currency} {budget.toLocaleString()}</strong>
        </label>
        <input
          id={`${formId}-budget`}
          type="range"
          className={styles.rangeInput}
          min={100}
          max={20000}
          step={100}
          value={budget}
          onChange={(e) => setBudget(Number(e.target.value))}
          aria-valuemin={100}
          aria-valuemax={20000}
          aria-valuenow={budget}
          aria-valuetext={`${currency} ${budget}`}
        />
        <div className={styles.rangeLabels} aria-hidden="true">
          <span>$100</span><span>$5K</span><span>$10K</span><span>$20K</span>
        </div>
      </div>

      {/* Currency & Travelers */}
      <div className={styles.dateRow}>
        <div className="form-group">
          <label htmlFor={`${formId}-currency`} className="form-label">💱 Currency</label>
          <select
            id={`${formId}-currency`}
            className="form-input"
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
          >
            <option value="USD">USD — US Dollar</option>
            <option value="EUR">EUR — Euro</option>
            <option value="GBP">GBP — British Pound</option>
            <option value="INR">INR — Indian Rupee</option>
            <option value="JPY">JPY — Japanese Yen</option>
            <option value="AUD">AUD — Australian Dollar</option>
            <option value="CAD">CAD — Canadian Dollar</option>
          </select>
        </div>
        <div className="form-group">
          <label htmlFor={`${formId}-adults`} className="form-label">👥 Adults</label>
          <select
            id={`${formId}-adults`}
            className="form-input"
            value={adults}
            onChange={(e) => setAdults(Number(e.target.value))}
          >
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <option key={n} value={n}>{n} {n === 1 ? "Adult" : "Adults"}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Interests */}
      <div className="form-group">
        <p className="form-label" id={`${formId}-interests-label`}>
          🎯 Travel Interests{" "}
          <span aria-hidden="true">*</span>
          <span className={styles.hint}> (select all that apply)</span>
        </p>
        <div
          className={styles.chipGrid}
          role="group"
          aria-labelledby={`${formId}-interests-label`}
          aria-describedby={errors.interests ? `${formId}-interests-error` : undefined}
        >
          {INTERESTS.map(({ value, label, emoji }) => (
            <button
              key={value}
              type="button"
              className={`${styles.chip} ${selectedInterests.includes(value) ? styles.chipActive : ""}`}
              onClick={() => toggleInterest(value)}
              aria-pressed={selectedInterests.includes(value)}
            >
              <span aria-hidden="true">{emoji}</span> {label}
            </button>
          ))}
        </div>
        {errors.interests && (
          <span id={`${formId}-interests-error`} className="form-error" role="alert">
            {errors.interests}
          </span>
        )}
      </div>

      {/* Transport */}
      <div className="form-group">
        <p className="form-label" id={`${formId}-transport-label`}>
          🚗 Transport Preferences <span aria-hidden="true">*</span>
        </p>
        <div
          className={styles.chipGrid}
          role="group"
          aria-labelledby={`${formId}-transport-label`}
        >
          {TRANSPORT_MODES.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              className={`${styles.chip} ${selectedTransport.includes(value) ? styles.chipActive : ""}`}
              onClick={() => toggleTransport(value)}
              aria-pressed={selectedTransport.includes(value)}
            >
              {label}
            </button>
          ))}
        </div>
        {errors.transport && (
          <span className="form-error" role="alert">{errors.transport}</span>
        )}
      </div>

      {/* Accommodation & Pace */}
      <div className={styles.dateRow}>
        <div className="form-group">
          <label htmlFor={`${formId}-accommodation`} className="form-label">🏨 Accommodation</label>
          <select
            id={`${formId}-accommodation`}
            className="form-input"
            value={accommodationStyle}
            onChange={(e) => setAccommodationStyle(e.target.value as TravelPreferences["accommodationStyle"])}
          >
            <option value="budget_hostel">🛏 Budget Hostel</option>
            <option value="mid_range_hotel">🏨 Mid-Range Hotel</option>
            <option value="luxury_hotel">⭐ Luxury Hotel</option>
            <option value="boutique_hotel">🏩 Boutique Hotel</option>
            <option value="airbnb">🏡 Airbnb / Vacation Rental</option>
            <option value="resort">🌴 Resort</option>
            <option value="camping">⛺ Camping</option>
          </select>
        </div>
        <div className="form-group">
          <label htmlFor={`${formId}-pace`} className="form-label">⚡ Trip Pace</label>
          <select
            id={`${formId}-pace`}
            className="form-input"
            value={pacePreference}
            onChange={(e) => setPacePreference(e.target.value as TravelPreferences["pacePreference"])}
          >
            <option value="relaxed">😌 Relaxed — Slow & Leisurely</option>
            <option value="moderate">🚶 Moderate — Balanced</option>
            <option value="intensive">🏃 Intensive — Pack It All In</option>
          </select>
        </div>
      </div>

      {/* Submit */}
      <button
        type="submit"
        className="btn btn-primary btn-lg"
        disabled={isLoading}
        style={{ width: "100%", marginTop: "var(--space-4)" }}
        aria-busy={isLoading}
      >
        {isLoading ? (
          <>
            <span className="spinner" aria-hidden="true" /> Generating your plan...
          </>
        ) : (
          "✨ Generate AI Itinerary"
        )}
      </button>
    </form>
  );
}

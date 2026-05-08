/**
 * NomadIQ Landing Page — Hero with travel imagery, Destinations, Features, CTA.
 * Server component for fast initial load and SEO.
 */
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "NomadIQ — AI Travel Planning Engine",
  description:
    "Plan your perfect trip with AI. NomadIQ generates personalized itineraries, adapts in real time, and finds hidden gems — powered by Google Gemini.",
};

const DESTINATIONS = [
  {
    name: "Tokyo",
    country: "Japan",
    image: "/images/destinations/tokyo.png",
    tagline: "Neon Lights & Cherry Blossoms",
    rating: "4.9",
  },
  {
    name: "Paris",
    country: "France",
    image: "/images/destinations/paris.png",
    tagline: "City of Love & Light",
    rating: "4.8",
  },
  {
    name: "Bali",
    country: "Indonesia",
    image: "/images/destinations/bali.png",
    tagline: "Tropical Paradise",
    rating: "4.9",
  },
  {
    name: "Swiss Alps",
    country: "Switzerland",
    image: "/images/destinations/switzerland.png",
    tagline: "Majestic Mountain Escapes",
    rating: "4.9",
  },
  {
    name: "Dubai",
    country: "UAE",
    image: "/images/destinations/dubai.png",
    tagline: "Futuristic Luxury",
    rating: "4.7",
  },
  {
    name: "Santorini",
    country: "Greece",
    image: "/images/destinations/santorini.png",
    tagline: "Aegean Sunset Dreams",
    rating: "4.8",
  },
  {
    name: "Maldives",
    country: "Indian Ocean",
    image: "/images/destinations/maldives.png",
    tagline: "Crystal Clear Paradise",
    rating: "4.9",
  },
];

const FEATURES = [
  {
    icon: "🤖",
    title: "Gemini AI Planning",
    description:
      "Our Gemini-powered engine generates detailed, realistic day-by-day itineraries tailored to your preferences and budget.",
  },
  {
    icon: "🔄",
    title: "Adaptive Replanning",
    description:
      "Weather change? Budget shift? NomadIQ re-optimizes your plan in real time — no manual updates needed.",
  },
  {
    icon: "🗺️",
    title: "Google Maps Integration",
    description:
      "Interactive maps with live place data, directions, and real-time business hours from Google Places API.",
  },
  {
    icon: "💬",
    title: "AI Travel Assistant",
    description:
      "Chat with your personal AI travel expert — get recommendations, local tips, and instant answers 24/7.",
  },
  {
    icon: "💰",
    title: "Budget Optimizer",
    description:
      "Maximize every dollar with smart budget allocation across accommodation, food, transport, and activities.",
  },
  {
    icon: "💎",
    title: "Hidden Gems Discovery",
    description:
      "Skip the tourist traps. NomadIQ surfaces authentic local experiences the travel guides miss.",
  },
];

const STATS = [
  { value: "10M+", label: "Places Indexed" },
  { value: "150+", label: "Countries Covered" },
  { value: "98%", label: "Satisfaction Rate" },
  { value: "<10s", label: "Plan Generation" },
];

const TESTIMONIALS = [
  {
    quote: "NomadIQ planned our entire 2-week Japan trip in seconds. Every restaurant, every hidden temple — it was perfect.",
    name: "Sarah K.",
    location: "New York, USA",
    avatar: "🧑‍💼",
  },
  {
    quote: "The AI replanning feature saved our Bali trip when a typhoon hit. It instantly reorganized everything.",
    name: "Marco R.",
    location: "Milan, Italy",
    avatar: "👨‍💻",
  },
  {
    quote: "Best travel tool I've ever used. The hidden gems feature found us an incredible local food market in Paris.",
    name: "Priya S.",
    location: "Mumbai, India",
    avatar: "👩‍🎨",
  },
];

export default function HomePage() {
  return (
    <div className={styles.page}>
      {/* ── Navigation ── */}
      <nav className={styles.nav} aria-label="Main navigation">
        <div className={`container ${styles.navInner}`}>
          <Link href="/" className={styles.logo} aria-label="NomadIQ home">
            <span className={styles.logoIcon} aria-hidden="true">✈</span>
            <span className="gradient-text">NomadIQ</span>
          </Link>
          <div className={styles.navLinks}>
            <Link href="#destinations" className={styles.navLink}>Destinations</Link>
            <Link href="#features" className={styles.navLink}>Features</Link>
            <Link href="/plan" className="btn btn-primary">
              Start Planning
            </Link>
          </div>
        </div>
      </nav>

      {/* ── Hero Section with Background Image ── */}
      <section className={styles.hero} aria-labelledby="hero-heading">
        <div className={styles.heroImageWrap}>
          <Image
            src="/images/hero.png"
            alt="Traveler overlooking a stunning sunset landscape"
            fill
            priority
            className={styles.heroImage}
            sizes="100vw"
          />
          <div className={styles.heroOverlay} />
        </div>
        <div className={`container ${styles.heroInner}`}>
          <div className={styles.heroBadge}>
            <span className="badge badge-primary">✨ Powered by Google Gemini AI</span>
          </div>
          <h1 id="hero-heading" className={styles.heroTitle}>
            Your AI Travel{" "}
            <span className="gradient-text">Operating System</span>
          </h1>
          <p className={styles.heroSubtitle}>
            NomadIQ dynamically plans, optimizes, and adapts your travel experiences in real
            time — based on your preferences, budget, and live conditions.
          </p>
          <div className={styles.heroActions}>
            <Link href="/plan" className="btn btn-primary btn-lg">
              Plan My Trip ✈
            </Link>
            <Link href="#destinations" className="btn btn-secondary btn-lg">
              Explore Destinations
            </Link>
          </div>

          {/* Stats Row */}
          <div className={styles.statsRow} role="list" aria-label="Platform statistics">
            {STATS.map((stat) => (
              <div key={stat.label} className={styles.statItem} role="listitem">
                <span className={styles.statValue}>{stat.value}</span>
                <span className={styles.statLabel}>{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Popular Destinations ── */}
      <section id="destinations" className={styles.destinations} aria-labelledby="destinations-heading">
        <div className="container">
          <div className={styles.sectionHeader}>
            <span className="badge badge-gold">🌍 Trending Destinations</span>
            <h2 id="destinations-heading">
              Explore the World&apos;s{" "}
              <span className="gradient-text">Most Loved</span> Places
            </h2>
            <p>
              From the neon streets of Tokyo to the serene beaches of Maldives — let AI craft your perfect journey.
            </p>
          </div>
          <div className={styles.destGrid} role="list">
            {DESTINATIONS.map((dest, idx) => (
              <Link
                key={dest.name}
                href={`/plan?destination=${encodeURIComponent(dest.name + ", " + dest.country)}`}
                className={`${styles.destCard} ${idx === 0 ? styles.destCardLarge : ""}`}
                role="listitem"
              >
                <Image
                  src={dest.image}
                  alt={`${dest.name}, ${dest.country} — ${dest.tagline}`}
                  fill
                  sizes={idx === 0 ? "(max-width:768px) 100vw, 50vw" : "(max-width:768px) 100vw, 25vw"}
                  className={styles.destImage}
                />
                <div className={styles.destOverlay} />
                <div className={styles.destContent}>
                  <div className={styles.destRating}>⭐ {dest.rating}</div>
                  <h3 className={styles.destName}>{dest.name}</h3>
                  <p className={styles.destCountry}>{dest.country}</p>
                  <p className={styles.destTagline}>{dest.tagline}</p>
                </div>
                <div className={styles.destCta}>
                  <span>Plan Trip →</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features Section ── */}
      <section id="features" className={styles.features} aria-labelledby="features-heading">
        <div className="container">
          <div className={styles.sectionHeader}>
            <span className="badge badge-secondary">Core Features</span>
            <h2 id="features-heading">
              Everything You Need to{" "}
              <span className="gradient-text">Travel Smarter</span>
            </h2>
            <p>
              From AI-generated itineraries to real-time adaptive replanning — NomadIQ is
              the only travel tool you will ever need.
            </p>
          </div>
          <div className="grid-auto" role="list">
            {FEATURES.map((feature) => (
              <article key={feature.title} className={`card ${styles.featureCard}`} role="listitem">
                <div className={styles.featureIcon} aria-hidden="true">
                  {feature.icon}
                </div>
                <h3 className={styles.featureTitle}>{feature.title}</h3>
                <p className={styles.featureDesc}>{feature.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section className={styles.testimonials} aria-labelledby="testimonials-heading">
        <div className="container">
          <div className={styles.sectionHeader}>
            <span className="badge badge-success">💚 Loved by Travelers</span>
            <h2 id="testimonials-heading">
              What Our <span className="gradient-text">Travelers Say</span>
            </h2>
          </div>
          <div className={styles.testimonialGrid} role="list">
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className={styles.testimonialCard} role="listitem">
                <p className={styles.testimonialQuote}>&ldquo;{t.quote}&rdquo;</p>
                <div className={styles.testimonialAuthor}>
                  <span className={styles.testimonialAvatar} aria-hidden="true">{t.avatar}</span>
                  <div>
                    <span className={styles.testimonialName}>{t.name}</span>
                    <span className={styles.testimonialLocation}>{t.location}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Section ── */}
      <section className={styles.cta} aria-labelledby="cta-heading">
        <div className="container">
          <div className={styles.ctaCard}>
            <span className="badge badge-gold">🏆 Start for Free</span>
            <h2 id="cta-heading">
              Ready to Plan Your{" "}
              <span className="gradient-text">Dream Trip?</span>
            </h2>
            <p>
              Generate a complete AI-powered itinerary in under 10 seconds. No sign-up
              required to get started.
            </p>
            <Link href="/plan" className="btn btn-primary btn-lg">
              Create My Itinerary →
            </Link>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className={styles.footer} role="contentinfo">
        <div className={`container ${styles.footerInner}`}>
          <p className={styles.footerBrand}>
            <span aria-hidden="true">✈</span> NomadIQ
          </p>
          <p className={styles.footerText}>
            Built with Google Gemini AI · Google Maps · Firebase · Cloud Run
          </p>
        </div>
      </footer>
    </div>
  );
}

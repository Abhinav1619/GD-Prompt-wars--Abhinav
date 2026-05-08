/**
 * Test setup file for Vitest + React Testing Library.
 * Extends Vitest matchers with jest-dom assertions.
 */
import "@testing-library/jest-dom";
import { vi } from "vitest";

// Mock next/navigation
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() }),
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams(),
}));

// Mock next/font
vi.mock("next/font/google", () => ({
  Inter: () => ({ className: "mock-font", variable: "--font-inter" }),
}));

// Suppress console.error in tests (keep console.warn for debugging)
vi.spyOn(console, "error").mockImplementation(() => {});

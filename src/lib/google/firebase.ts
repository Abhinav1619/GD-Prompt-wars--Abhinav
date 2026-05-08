/**
 * Firebase Firestore client for NomadIQ.
 * Handles itinerary persistence and retrieval.
 */
import { initializeApp, getApps, FirebaseApp } from "firebase/app";
import {
  getFirestore,
  Firestore,
  doc,
  setDoc,
  getDoc,
  collection,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from "firebase/firestore";
import type { Itinerary } from "@/types";

// ── Firebase Config ───────────────────────────────────────────────────────────

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// ── Singleton Initialization ──────────────────────────────────────────────────

let app: FirebaseApp | null = null;
let db: Firestore | null = null;

/**
 * Returns a singleton Firestore instance.
 * Prevents duplicate app initialization in Next.js hot-reload.
 */
export function getFirestoreDb(): Firestore {
  if (!db) {
    if (!getApps().length) {
      app = initializeApp(firebaseConfig);
    } else {
      app = getApps()[0];
    }
    db = getFirestore(app!);
  }
  return db;
}

// ── Collection Constants ──────────────────────────────────────────────────────

const COLLECTIONS = {
  ITINERARIES: "itineraries",
} as const;

// ── Itinerary CRUD ────────────────────────────────────────────────────────────

/**
 * Saves a new itinerary to Firestore.
 * @param itinerary - The complete itinerary object to persist
 */
export async function saveItinerary(itinerary: Itinerary): Promise<void> {
  const firestore = getFirestoreDb();
  const ref = doc(firestore, COLLECTIONS.ITINERARIES, itinerary.id);
  await setDoc(ref, {
    ...itinerary,
    _savedAt: serverTimestamp(),
  });
}

/**
 * Retrieves an itinerary by its ID.
 * @param id - The itinerary document ID
 * @returns The itinerary or null if not found
 */
export async function getItinerary(id: string): Promise<Itinerary | null> {
  const firestore = getFirestoreDb();
  const ref = doc(firestore, COLLECTIONS.ITINERARIES, id);
  const snap = await getDoc(ref);

  if (!snap.exists()) return null;
  return snap.data() as Itinerary;
}

/**
 * Retrieves all itineraries for a specific user, ordered by creation date.
 * @param userId - The user's ID
 * @param maxResults - Maximum number of results to return (default 10)
 */
export async function getUserItineraries(
  userId: string,
  maxResults: number = 10,
): Promise<Itinerary[]> {
  const firestore = getFirestoreDb();
  const q = query(
    collection(firestore, COLLECTIONS.ITINERARIES),
    where("userId", "==", userId),
    orderBy("createdAt", "desc"),
    limit(maxResults),
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => d.data() as Itinerary);
}

/**
 * Updates an existing itinerary document with partial data.
 * @param id - The itinerary ID to update
 * @param updates - Partial itinerary data to merge
 */
export async function updateItinerary(
  id: string,
  updates: Partial<Itinerary>,
): Promise<void> {
  const firestore = getFirestoreDb();
  const ref = doc(firestore, COLLECTIONS.ITINERARIES, id);
  await updateDoc(ref, {
    ...updates,
    updatedAt: new Date().toISOString(),
  });
}

/**
 * Deletes an itinerary from Firestore.
 * @param id - The itinerary ID to delete
 */
export async function deleteItinerary(id: string): Promise<void> {
  const firestore = getFirestoreDb();
  const ref = doc(firestore, COLLECTIONS.ITINERARIES, id);
  await deleteDoc(ref);
}

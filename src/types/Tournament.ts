// src/types/Tournament.ts

import { Robot } from './Robot'; // Import the Robot type

/**
 * Represents a tournament listed on the dashboard.
 */
export interface Tournament {
  id: string; // Tournament ID (from Challonge)
  name: string; // Tournament name
  state: string; // e.g., "pending", "underway", "complete"
  // Add any other relevant tournament properties from Challonge API if needed for the dashboard list
}

/**
 * Represents the structure of tournament data stored in Firestore.
 * This includes data fetched from Challonge and additional application state.
 */
export interface FirestoreTournamentData {
  robots: { [challongeId: number]: Robot }; // Robots indexed by their Challonge ID
  createdAt: Date | null; // Timestamp when the tournament data was first created in Firestore
  createdBy: string; // User UID who initialized the tournament data
  challongeApiKey: string; // The Challonge API key used for this tournament
  selectedMatchId: number | null; // Currently selected match ID for the queue
  onDeckMatchId: number | null; // Match ID next in the queue
  queueingMatchId: number | null; // Match ID after the on-deck match
  lastChallongeSync: Date | null; // Timestamp of the last successful Challonge sync from Firestore
  timerGreenThresholdMinutes?: number; // Optional: Minutes before robot timer turns green
  youtubeStreamLink?: string; // Optional: YouTube stream link
}

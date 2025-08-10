// src/components/constants/FirestoreConstants.ts

/**
 * Centralized constants related to Firestore collection and document field names.
 */

// Collection names
export const TOURNAMENTS_COLLECTION = 'tournaments';
export const USERS_COLLECTION = 'users';

// Tournament document field names
export const TOURNAMENT_FIELDS = {
  ROBOTS: 'robots',
  CREATED_AT: 'createdAt',
  CREATED_BY: 'createdBy',
  CHALLONGE_API_KEY: 'challongeApiKey',
  SELECTED_MATCH_ID: 'selectedMatchId',
  ON_DECK_MATCH_ID: 'onDeckMatchId',
  QUEUEING_MATCH_ID: 'queueingMatchId',
  LAST_CHALLONGE_SYNC: 'lastChallongeSync',
  TIMER_GREEN_THRESHOLD_MINUTES: 'timerGreenThresholdMinutes',
  YOUTUBE_STREAM_LINK: 'youtubeStreamLink',
};

// User document field names
export const USER_FIELDS = {
  CHALLONGE_API_KEY: 'challonge_api_key', // This matches the field name in your original code
  // Add other user fields if necessary, e.g., 'email', 'displayName'
};

// Add any other Firestore-related constants here

// src/components/api/ChallongeApi.ts

import { Tournament, Match } from '../../types'; // Import necessary types
import { getAuth } from 'firebase/auth'; // Import getAuth to get the ID token
import { CHALLONGE_PROXY_BASE_URL } from '../constants/ApiConstants'; // Import base URL constant

/**
 * Fetches a list of tournaments from Challonge via the Cloud Function.
 * NOTE: This function is primarily used by the Dashboard and assumes a logged-in user
 * with their API key. View-only access for a specific tournament is handled by
 * fetchTournamentDetails, fetchParticipants, and fetchMatches.
 * @param apiKey The user's Challonge API key.
 * @param userId The current user's Firebase UID (for authentication).
 * @param state Optional state filter (e.g., 'open', 'all'). Defaults to 'open'.
 * @returns A promise that resolves with an array of Tournament objects.
 * @throws An error if the fetch fails or the response is not OK, or if user is not authenticated.
 */
export const fetchTournamentsFromChallonge = async (apiKey: string, userId: string, state: string = 'open'): Promise<Tournament[]> => {
  console.log("ChallongeApi: fetchTournamentsFromChallonge called.");
  const auth = getAuth();
  const idToken = await auth.currentUser?.getIdToken(); // Get the Firebase ID token

  // Dashboard list requires an authenticated user
  if (!idToken) {
    console.error("ChallongeApi: fetchTournamentsFromChallonge - User not authenticated.");
    throw new Error('User not authenticated.');
  }

  const url = `${CHALLONGE_PROXY_BASE_URL}?api_key=${apiKey}&state=${state}`;
  console.log("ChallongeApi: fetchTournamentsFromChallonge - Fetching from URL");

  try {
    const response = await fetch(url, {
      method: 'GET',
      mode: 'cors',
      headers: {
        'Authorization': `Bearer ${idToken}`, // Include the ID token for authentication
        'Content-Type': 'application/json',
      },
    });

    console.log("ChallongeApi: fetchTournamentsFromChallonge - Received response. Status:", response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Challonge API fetch tournaments failed:', response.status, errorText);
      throw new Error(`Failed to fetch tournaments: ${response.statusText} - ${errorText}`);
    }

    console.log("ChallongeApi: fetchTournamentsFromChallonge - Response is OK. Parsing JSON...");
    const data = await response.json();
    console.log("ChallongeApi: fetchTournamentsFromChallonge - JSON parsed successfully.");

    // Map the response to match the Tournament interface
    const tournamentsData: Tournament[] = Array.isArray(data)
      ? data.map((item: any) => ({
          id: item.tournament.id.toString(), // Ensure ID is a string
          name: item.tournament.name,
          state: item.tournament.state,
        }))
      : [];

    console.log("ChallongeApi: fetchTournamentsFromChallonge - Data mapped. Returning tournaments.");
    return tournamentsData;
  } catch (error) {
    console.error('ChallongeApi: Error in fetchTournamentsFromChallonge:', error);
    throw error; // Re-throw the error after logging
  }
};

/**
 * Fetches details for a specific tournament from Challonge via the Cloud Function.
 * Allows fetching with either a Firebase ID token (if logged in) or just the API key parameter.
 * @param apiKey The Challonge API key (preferably from Firestore).
 * @param tournamentId The ID of the tournament to fetch.
 * @param userId The current user's Firebase UID (for authentication in Cloud Function, can be 'anonymous').
 * @returns A promise that resolves with the tournament details.
 * @throws An error if the fetch fails or the response is not OK.
 */
export const fetchTournamentDetailsFromChallonge = async (apiKey: string, tournamentId: string, userId: string): Promise<any> => {
  console.log(`ChallongeApi: fetchTournamentDetailsFromChallonge called for tournament ${tournamentId}.`);
  const auth = getAuth();
  // Attempt to get ID token, but don't block if user is not logged in
  const idToken = await auth.currentUser?.getIdToken().catch(err => {
      console.warn("ChallongeApi: fetchTournamentDetailsFromChallonge - Could not get ID token:", err);
      return null; // Return null if getting token fails (e.g., user is null)
  });

  // Ensure we have an API key to make the request
  if (!apiKey) {
      console.error("ChallongeApi: fetchTournamentDetailsFromChallonge - API key is missing.");
      throw new Error('Challonge API key is required to fetch tournament details.');
  }

  // Construct the URL, always including the API key parameter for the Cloud Function
  const url = `${CHALLONGE_PROXY_BASE_URL}?api_key=${apiKey}&tournament_id=${tournamentId}`;
  console.log("ChallongeApi: fetchTournamentDetailsFromChallonge - Fetching from URL");

  try {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };
    // Include the Authorization header ONLY if an ID token is available
    if (idToken) {
      headers['Authorization'] = `Bearer ${idToken}`;
    } else {
        console.log("ChallongeApi: fetchTournamentDetailsFromChallonge - No ID token available, fetching without Authorization header.");
    }


    const response = await fetch(url, {
      method: 'GET',
      mode: 'cors',
      headers: headers, // Use the dynamically created headers
    });

     console.log("ChallongeApi: fetchTournamentDetailsFromChallonge - Received response. Status:", response.status);

    if (!response.ok) {
       const errorText = await response.text();
       console.error('Challonge API fetch tournament details failed:', response.status, errorText);
      throw new Error(`Failed to fetch tournament details: ${response.statusText} - ${errorText}`);
    }

    console.log("ChallongeApi: fetchTournamentDetailsFromChallonge - Response is OK. Parsing JSON...");
    const data = await response.json();
    console.log("ChallongeApi: fetchTournamentDetailsFromChallonge - JSON parsed successfully.");
    console.log("ChallongeApi: fetchTournamentDetailsFromChallonge - Returning data.");
    return data;
  } catch (error) {
    console.error(`ChallongeApi: Error in fetchTournamentDetailsFromChallonge for tournament ${tournamentId}:`, error);
    throw error;
  }
};


/**
 * Fetches participants for a specific tournament from Challonge via the Cloud Function.
 * Allows fetching with either a Firebase ID token (if logged in) or just the API key parameter.
 * @param apiKey The Challonge API key (preferably from Firestore).
 * @param tournamentId The ID of the tournament to fetch participants for.
 * @param userId The current user's Firebase UID (for authentication in Cloud Function, can be 'anonymous').
 * @returns A promise that resolves with an array of participant data (structure depends on Challonge API response).
 * @throws An error if the fetch fails or the response is not OK.
 */
export const fetchParticipantsFromChallonge = async (apiKey: string, tournamentId: string, userId: string): Promise<any[]> => {
  console.log(`ChallongeApi: fetchParticipantsFromChallonge called for tournament ${tournamentId}.`);
  const auth = getAuth();
   const idToken = await auth.currentUser?.getIdToken().catch(err => {
      console.warn("ChallongeApi: fetchParticipantsFromChallonge - Could not get ID token:", err);
      return null;
  });

   if (!apiKey) {
      console.error("ChallongeApi: fetchParticipantsFromChallonge - API key is missing.");
      throw new Error('Challonge API key is required to fetch participants.');
  }


  const url = `${CHALLONGE_PROXY_BASE_URL}?api_key=${apiKey}&tournament_id=${tournamentId}/participants`;
  console.log("ChallongeApi: fetchParticipantsFromChallonge - Fetching from URL");

  try {
     const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };
    if (idToken) {
      headers['Authorization'] = `Bearer ${idToken}`;
    } else {
         console.log("ChallongeApi: fetchParticipantsFromChallonge - No ID token available, fetching without Authorization header.");
    }

    const response = await fetch(url, {
      method: 'GET',
      mode: 'cors',
      headers: headers,
    });

    console.log("ChallongeApi: fetchParticipantsFromChallonge - Received response. Status:", response.status);

    if (!response.ok) {
       const errorText = await response.text();
       console.error('Challonge API fetch participants failed:', response.status, errorText);
      throw new Error(`Failed to fetch participants: ${response.statusText} - ${errorText}`);
    }

    console.log("ChallongeApi: fetchParticipantsFromChallonge - Response is OK. Parsing JSON...");
    const data = await response.json();
    console.log("ChallongeApi: fetchParticipantsFromChallonge - JSON parsed successfully.");
    console.log("ChallongeApi: fetchParticipantsFromChallonge - Returning data.");
    return Array.isArray(data) ? data : []; // Ensure an array is returned
  } catch (error) {
    console.error(`ChallongeApi: Error in fetchParticipantsFromChallonge for tournament ${tournamentId}:`, error);
    throw error;
  }
};

/**
 * Fetches matches for a specific tournament from Challonge via the Cloud Function.
 * Allows fetching with either a Firebase ID token (if logged in) or just the API key parameter.
 * @param apiKey The Challonge API key (preferably from Firestore).
 * @param tournamentId The ID of the tournament to fetch matches for.
 * @param userId The current user's Firebase UID (for authentication in Cloud Function, can be 'anonymous').
 * @returns A promise that resolves with an array of match data (structure depends on Challonge API response).
 * @throws An error if the fetch fails or the response is not OK.
 */
export const fetchMatchesFromChallonge = async (apiKey: string, tournamentId: string, userId: string): Promise<any[]> => {
  console.log(`ChallongeApi: fetchMatchesFromChallonge called for tournament ${tournamentId}.`);
  const auth = getAuth();
   const idToken = await auth.currentUser?.getIdToken().catch(err => {
      console.warn("ChallongeApi: fetchMatchesFromChallonge - Could not get ID token:", err);
      return null;
  });

   if (!apiKey) {
      console.error("ChallongeApi: fetchMatchesFromChallonge - API key is missing.");
      throw new Error('Challonge API key is required to fetch matches.');
  }

  const url = `${CHALLONGE_PROXY_BASE_URL}?api_key=${apiKey}&tournament_id=${tournamentId}/matches`;
  console.log("ChallongeApi: fetchMatchesFromChallonge - Fetching from URL");

  try {
     const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };
    if (idToken) {
      headers['Authorization'] = `Bearer ${idToken}`;
    } else {
         console.log("ChallongeApi: fetchMatchesFromChallonge - No ID token available, fetching without Authorization header.");
    }

    const response = await fetch(url, {
      method: 'GET',
      mode: 'cors',
      headers: headers,
    });

    console.log("ChallongeApi: fetchMatchesFromChallonge - Received response. Status:", response.status);

    if (!response.ok) {
       const errorText = await response.text();
       console.error('Challonge API fetch matches failed:', response.status, errorText);
      throw new Error(`Failed to fetch matches: ${response.statusText} - ${errorText}`);
    }

    console.log("ChallongeApi: fetchMatchesFromChallonge - Response is OK. Parsing JSON...");
    const data = await response.json();
    console.log("ChallongeApi: fetchMatchesFromChallonge - JSON parsed successfully.");
    console.log("ChallongeApi: fetchMatchesFromChallonge - Returning data.");
    return Array.isArray(data) ? data : []; // Ensure an array is returned
  } catch (error) {
    console.error(`ChallongeApi: Error in fetchMatchesFromChallonge for tournament ${tournamentId}:`, error);
    throw error;
  }
};

/**
 * Reports the winner of a match to Challonge via the Cloud Function.
 * This function requires a Firebase ID token because reporting results is an authorized action.
 * @param apiKey The Challonge API key (preferably from Firestore).
 * @param tournamentId The ID of the tournament.
 * @param matchId The ID of the match to report.
 * @param winnerId The Challonge participant ID of the winner.
 * @param scoresCsv The scores in CSV format (e.g., "2-1").
 * @param userId The current user's Firebase UID (for authentication).
 * @returns A promise that resolves when the report is successful.
 * @throws An error if the fetch fails or the response is not OK, or if user is not authenticated.
 */
export const reportMatchWinnerToChallonge = async (apiKey: string, tournamentId: string, matchId: number, winnerId: number, scoresCsv: string, userId: string): Promise<void> => {
  console.log(`ChallongeApi: reportMatchWinnerToChallonge called for match ${matchId} in tournament ${tournamentId}.`);
  const auth = getAuth();
  const idToken = await auth.currentUser?.getIdToken(); // This action REQUIRES an ID token

  if (!idToken) {
     console.error("ChallongeApi: reportMatchWinnerToChallonge - User not authenticated. Cannot report winner.");
    throw new Error('User not authenticated. You must be logged in to report results.');
  }

  // Ensure we have an API key to make the request
   if (!apiKey) {
      console.error("ChallongeApi: reportMatchWinnerToChallonge - API key is missing.");
      throw new Error('Challonge API key is required to report results.');
  }


  // Challonge API requires PUT method for match update
  const url = `${CHALLONGE_PROXY_BASE_URL}?api_key=${apiKey}&tournament_id=${tournamentId}&match_id=${matchId}&winner_id=${winnerId}&scores_csv=${scoresCsv}`;
  console.log("ChallongeApi: reportMatchWinnerToChallonge - Fetching from URL");


  try {
    const response = await fetch(url, {
      method: 'PUT', // Use PUT for reporting results
      headers: {
        'Authorization': `Bearer ${idToken}`, // Include the ID token for authentication
        'Content-Type': 'application/json', // Challonge API often expects JSON even for PUT
      },
    });

     console.log("ChallongeApi: reportMatchWinnerToChallonge - Received response. Status:", response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Challonge API report winner failed:', response.status, errorText);
      throw new Error(`Failed to report winner: ${response.statusText} - ${errorText}`);
    }

    // No need to return data for a successful PUT usually
    console.log(`ChallongeApi: reportMatchWinnerToChallonge - Match ${matchId} winner ${winnerId} reported successfully.`);
  } catch (error) {
    console.error(`ChallongeApi: Error in reportMatchWinnerToChallonge for match ${matchId}:`, error);
    throw error;
  }
};

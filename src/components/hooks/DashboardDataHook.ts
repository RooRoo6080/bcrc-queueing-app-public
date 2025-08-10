// src/components/hooks/DashboardDataHook.ts

import { useState, useEffect } from 'react';
import { useAuth } from './AuthHooks'; // Import the auth hook
import { Tournament } from '../../types'; // Import the Tournament type
import { fetchTournamentsFromChallonge } from '../api/ChallongeApi'; // Import the API function

/**
 * Custom hook to fetch and manage the list of active tournaments for the dashboard.
 * @returns An object containing the list of tournaments, loading state, and any error.
 */
export const useDashboardTournaments = () => {
  // State to hold the list of tournaments
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  // State to track loading status
  const [loading, setLoading] = useState(true); // Initialize loading to true
  // State to hold any error that occurs
  const [error, setError] = useState<string | null>(null);

  // Use the auth hook to get the current user and their API key, and auth loading state
  const { user, challongeApiKey, isAuthLoading } = useAuth();

  useEffect(() => {
    console.log("useDashboardTournaments useEffect triggered.");
    // Async function to fetch tournaments
    const loadTournaments = async () => {
      console.log("useDashboardTournaments: loadTournaments function started.");
      // Only attempt to fetch if user and API key are available AND auth loading is complete
      if (!isAuthLoading && user && challongeApiKey) {
        console.log("useDashboardTournaments: Auth is loaded, user and API key are available. Starting fetch.");
        setLoading(true); // Start loading for tournament data
        setError(null); // Clear previous errors
        try {
          console.log("useDashboardTournaments: Calling fetchTournamentsFromChallonge...");
          // Fetch tournaments using the dedicated API function
          const fetchedTournaments = await fetchTournamentsFromChallonge(challongeApiKey, user.uid); // Pass user UID for auth header
          console.log("useDashboardTournaments: fetchTournamentsFromChallonge returned data");
          setTournaments(fetchedTournaments); // Update tournaments state
          console.log("useDashboardTournaments: Tournaments state updated.");
        } catch (err: any) {
          console.error('useDashboardTournaments: Error fetching dashboard tournaments:', err);
          setError(err.message || 'Failed to fetch tournaments.'); // Set error state
          setTournaments([]); // Clear tournaments on error
          console.log("useDashboardTournaments: Error state updated.");
        } finally {
          // This block should always execute after try or catch
          console.log("useDashboardTournaments: loadTournaments finally block.");
          setLoading(false); // End loading regardless of success or failure
          console.log("useDashboardTournaments: Loading set to false.");
        }
      } else if (!isAuthLoading && !user) {
         // If auth loading is complete but no user, clear tournaments and stop loading
        console.log("useDashboardTournaments: Auth loaded, but no user. Clearing tournaments.");
        setTournaments([]);
        setLoading(false);
        setError(null); // Clear error if user logs out
      } else if (!isAuthLoading && user && !challongeApiKey) {
        // If auth loading is complete, user is logged in but no API key is found
        console.log("useDashboardTournaments: Auth loaded, user exists, but no API key.");
        setTournaments([]);
        setLoading(false);
        setError("No Challonge API key found for your account. Please add it in your profile settings.");
      } else {
          // This case covers when isAuthLoading is true
          console.log("useDashboardTournaments: Auth is still loading. Waiting...");
          // Keep loading state true, it will be set to false once auth is done
          // setLoading(true); // Already true by default
      }
    };

    loadTournaments(); // Call the async function

    // The effect should re-run when user, API key, or auth loading state changes
  }, [user, challongeApiKey, isAuthLoading]);

  // Return the tournaments, loading state, and error
  return { tournaments, loading, error };
};

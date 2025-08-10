import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { User } from 'firebase/auth';
import { Timestamp } from 'firebase/firestore';

// Import types
import { Robot, Match, FirestoreTournamentData } from '../../types';

// Import API and Firestore services
import {
  fetchTournamentDetailsFromChallonge,
  fetchParticipantsFromChallonge,
  fetchMatchesFromChallonge,
  reportMatchWinnerToChallonge,
} from '../api/ChallongeApi';
import {
  getFirestoreTournamentData, // Ensure this is imported for the keep-alive
  setFirestoreTournamentData,
  updateFirestoreTournamentData,
  subscribeToTournamentUpdates,
} from '../api/FirestoreService';

// Import utility helpers
import { calculateTimeSince } from '../utils/MatchHelpers';

// Import auth hook
import { useAuth } from './AuthHooks';

// Import constants
import { TOURNAMENT_FIELDS } from '../constants/FirestoreConstants';

/**
 * Defines the shape of the object returned by useTournamentData.
 */
interface UseTournamentDataReturn {
  tournamentId: string | undefined;
  tournamentName: string;
  challongeIdentifier: string | null;
  tournamentState: string | null;
  robots: Robot[];
  matches: Match[];
  availableMatches: Match[];
  selectedMatchId: number | null;
  onDeckMatchId: number | null;
  queueingMatchId: number | null;
  loading: boolean;
  error: string | null;
  isAuthorized: boolean;
  timerGreenThresholdMinutes: number;
  youtubeStreamLink: string | null;
  reportWinner: (winnerId: number) => Promise<void>;
  updateSelectedMatch: (matchId: number | null) => Promise<void>;
  updateOnDeckMatch: (matchId: number | null) => Promise<void>;
  updateQueueingMatch: (matchId: number | null) => Promise<void>;
  updateTournamentSettings: (settings: { timerGreenThresholdMinutes?: number, youtubeStreamLink?: string }) => Promise<void>;
  resumeRobotTimer: (robotId: number, minutes: number) => Promise<void>;
}


/**
 * Custom hook to fetch, initialize, and manage all data for a specific tournament page.
 * It handles fetching from Challonge, initializing/updating data in Firestore,
 * listening for real-time Firestore updates, and managing local state.
 * It supports both logged-in (authorized) and logged-out (view-only) users.
 *
 * @returns An object containing tournament data, loading/error states, and actions.
 */
export const useTournamentData = (): UseTournamentDataReturn => {
  const { tournamentId } = useParams<{ tournamentId: string }>();
  const { user, challongeApiKey: userChallongeApiKey, isAuthLoading } = useAuth();

  const [tournamentName, setTournamentName] = useState<string>('');
  const [challongeIdentifier, setChallongeIdentifier] = useState<string | null>(null);
  const [tournamentState, setTournamentState] = useState<string | null>(null);
  const [robots, setRobots] = useState<Robot[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [availableMatches, setAvailableMatches] = useState<Match[]>([]);

  const [selectedMatchId, setSelectedMatchId] = useState<number | null>(null);
  const [onDeckMatchId, setOnDeckMatchId] = useState<number | null>(null);
  const [queueingMatchId, setQueueingMatchId] = useState<number | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [tournamentFirestoreApiKey, setTournamentFirestoreApiKey] = useState<string | null>(null);
  const [isInitialDataLoaded, setIsInitialDataLoaded] = useState(false);

  const [timerGreenThresholdMinutes, setTimerGreenThresholdMinutes] = useState<number>(22);
  const [youtubeStreamLink, setYoutubeStreamLink] = useState<string | null>(null);

  const lastChallongeSyncRef = useRef<Date | null>(null);


  // --- Helper function to fetch Challonge data ---
  const fetchChallongeData = useCallback(async (apiKey: string, userId: string) => {
    if (!tournamentId) return;

    console.log(`useTournamentData: fetchChallongeData called for tournament ${tournamentId}.`);
    try {
      console.log("useTournamentData: Calling fetchTournamentDetailsFromChallonge...");
      const tournamentDetails = await fetchTournamentDetailsFromChallonge(apiKey, tournamentId, userId);
      setTournamentName(tournamentDetails?.tournament?.name || '');
      setChallongeIdentifier(tournamentDetails?.tournament?.url || null);
      setTournamentState(tournamentDetails?.tournament?.state || null);
      console.log("useTournamentData: Tournament details state updated.");

      console.log("useTournamentData: Calling fetchParticipantsFromChallonge...");
      const participantsData = await fetchParticipantsFromChallonge(apiKey, tournamentId, userId);
      const challongeRobots: Robot[] = Array.isArray(participantsData)
        ? participantsData.map((participant: any) => ({
            name: participant.participant.name,
            challongeId: participant.participant.id,
            lastMatch: null,
          }))
        : [];
      console.log("useTournamentData: Participants fetched and mapped from Challonge.");

      console.log("useTournamentData: Calling fetchMatchesFromChallonge...");
      const matchesData = await fetchMatchesFromChallonge(apiKey, tournamentId, userId);
      const mappedMatches: Match[] = Array.isArray(matchesData)
        ? matchesData.map((match: any) => ({
            id: match.match.id,
            player1_id: match.match.player1_id,
            player2_id: match.match.player2_id,
            winner_id: match.match.winner_id,
            state: match.match.state,
            round: match.match.round,
          }))
        : [];
      setMatches(mappedMatches);
      console.log("useTournamentData: Matches state updated from Challonge.");

      const openMatches = mappedMatches.filter(
        (match: Match) =>
          match.state === 'open' &&
          match.player1_id !== null &&
          match.player2_id !== null
      );
      setAvailableMatches(openMatches);
      console.log("useTournamentData: Available matches state updated.");

      return { challongeRobots, mappedMatches };
    } catch (err: any) {
      console.error('useTournamentData: Error fetching Challonge data:', err);
      setError(err.message || 'Failed to fetch Challonge data.');
      throw err;
    }
  }, [tournamentId]);


  // --- Initialization and Data Fetching Effect ---
  useEffect(() => {
    console.log("useTournamentData useEffect triggered.", { tournamentId, user: user?.uid, userChallongeApiKey, isAuthLoading });

    if (!tournamentId || isAuthLoading) {
      console.log("useTournamentData: Waiting for tournamentId or auth loading.");
      if (!tournamentId) setError('No tournament ID provided.');
      return;
    }

    const loadTournamentData = async () => {
      console.log("useTournamentData: loadTournamentData function started.");
      if (!isInitialDataLoaded) {
           setLoading(true);
           console.log("useTournamentData: Setting loading to true for initial load.");
      }
      setError(null);

      try {
        console.log(`useTournamentData: Attempting to fetch tournament ${tournamentId} from Firestore...`);
        const firestoreData = await getFirestoreTournamentData(tournamentId);
        console.log('useTournamentData: Firestore data result:', firestoreData);

        let finalApiKeyForChallongeFetch: string | null = null;
        let initialChallongeRobots: Robot[] = [];

        if (firestoreData) {
          console.log('useTournamentData: Tournament data found in Firestore. Populating state...');
          const robotsArray: Robot[] = Object.values(firestoreData.robots || {}).map(
            (robot: any) => ({
              ...robot,
              lastMatch: robot.lastMatch instanceof Timestamp ? robot.lastMatch.toDate() : (robot.lastMatch instanceof Date ? robot.lastMatch : null),
            })
          );
          setRobots(robotsArray);
          setSelectedMatchId(firestoreData.selectedMatchId !== undefined ? firestoreData.selectedMatchId : null);
          setOnDeckMatchId(firestoreData.onDeckMatchId !== undefined ? firestoreData.onDeckMatchId : null);
          setQueueingMatchId(firestoreData.queueingMatchId !== undefined ? firestoreData.queueingMatchId : null);
          setTournamentFirestoreApiKey(firestoreData.challongeApiKey || null);
          lastChallongeSyncRef.current = firestoreData.lastChallongeSync instanceof Timestamp ? firestoreData.lastChallongeSync.toDate() : (firestoreData.lastChallongeSync instanceof Date ? firestoreData.lastChallongeSync : null);

          setTimerGreenThresholdMinutes(firestoreData.timerGreenThresholdMinutes !== undefined ? firestoreData.timerGreenThresholdMinutes : 22);
          setYoutubeStreamLink(firestoreData.youtubeStreamLink || null);

          console.log("useTournamentData: States updated from Firestore data.");

          finalApiKeyForChallongeFetch = firestoreData.challongeApiKey;
        }

        if (!finalApiKeyForChallongeFetch && userChallongeApiKey) {
            finalApiKeyForChallongeFetch = userChallongeApiKey;
            console.log("useTournamentData: Falling back to user's API key for Challonge fetch.");
        }

        const userIdForChallongeFetch = user?.uid || 'anonymous';

        if (finalApiKeyForChallongeFetch) {
            console.log(`useTournamentData: Fetching latest data from Challonge using key from Firestore/User.`);
            const fetchResult = await fetchChallongeData(finalApiKeyForChallongeFetch, userIdForChallongeFetch);
            if (fetchResult) {
                initialChallongeRobots = fetchResult.challongeRobots;
            }

            setRobots(prevRobots => {
                const mergedRobotsMap = new Map<number, Robot>();
                if (firestoreData?.robots) {
                   Object.values(firestoreData.robots).forEach((robot: any) => {
                       const lastMatchDate = robot.lastMatch instanceof Timestamp ? robot.lastMatch.toDate() : (robot.lastMatch instanceof Date ? robot.lastMatch : null);
                       mergedRobotsMap.set(robot.challongeId, { ...robot, lastMatch: lastMatchDate });
                   });
                } else {
                    prevRobots.forEach(robot => mergedRobotsMap.set(robot.challongeId, robot));
                }

                initialChallongeRobots.forEach(challongeRobot => {
                    if (mergedRobotsMap.has(challongeRobot.challongeId)) {
                        const existingRobot = mergedRobotsMap.get(challongeRobot.challongeId)!;
                        mergedRobotsMap.set(challongeRobot.challongeId, {
                            ...existingRobot,
                            name: challongeRobot.name,
                        });
                    } else {
                        mergedRobotsMap.set(challongeRobot.challongeId, challongeRobot);
                    }
                });
                return Array.from(mergedRobotsMap.values());
            });
            console.log("useTournamentData: Robots state updated by merging Challonge and Firestore data.");

            if (!firestoreData && user?.uid && userChallongeApiKey && userChallongeApiKey === finalApiKeyForChallongeFetch) {
                console.log('useTournamentData: Tournament data not found in Firestore. Initializing...');
                const initialFirestoreData: FirestoreTournamentData = {
                    robots: initialChallongeRobots.reduce((acc: any, robot) => {
                        acc[robot.challongeId] = robot;
                        return acc;
                    }, {}),
                    createdAt: new Date(),
                    createdBy: user.uid,
                    challongeApiKey: finalApiKeyForChallongeFetch,
                    selectedMatchId: null,
                    onDeckMatchId: null,
                    queueingMatchId: null,
                    lastChallongeSync: new Date(),
                    timerGreenThresholdMinutes: 22,
                    youtubeStreamLink: "",
                };
                await setFirestoreTournamentData(tournamentId, initialFirestoreData);
                console.log('useTournamentData: Initial tournament data saved to Firestore.');
                lastChallongeSyncRef.current = initialFirestoreData.lastChallongeSync;
            }
        } else {
            console.warn("useTournamentData: No API key available to fetch Challonge data.");
            if (!firestoreData) {
                setError('Could not fetch tournament data from Challonge or Firestore (missing API key).');
            }
        }

      } catch (err: any) {
        console.error('useTournamentData: Error loading tournament data:', err);
        setError(err.message || 'Failed to load tournament data.');
      } finally {
        console.log("useTournamentData: loadTournamentData finally block.");
        setLoading(false);
        setIsInitialDataLoaded(true);
        console.log("useTournamentData: Loading set to false, isInitialDataLoaded set to true.");
      }
    };

    if (!isAuthLoading && !isInitialDataLoaded) {
         console.log("useTournamentData: Auth loaded and initial data not loaded. Starting loadTournamentData.");
         loadTournamentData();
    } else if (!isAuthLoading && isInitialDataLoaded) {
         console.log("useTournamentData: Auth loaded and initial data already loaded. Skipping loadTournamentData.");
         setLoading(false);
    }
  }, [tournamentId, isAuthLoading, isInitialDataLoaded, fetchChallongeData, user, userChallongeApiKey]);


  // --- Firestore Real-time Subscription Effect ---
  useEffect(() => {
    console.log("useTournamentData Firestore Subscription useEffect triggered.", { tournamentId, isInitialDataLoaded });
    if (!tournamentId || !isInitialDataLoaded) {
         console.log("useTournamentData Firestore Subscription: Waiting for tournamentId or initial data load.");
         return;
    }

    console.log(`useTournamentData Firestore Subscription: Setting up Firestore subscription for tournament ${tournamentId}...`);

    const unsubscribe = subscribeToTournamentUpdates(
      tournamentId,
      async (firestoreData) => {
        console.log('useTournamentData Firestore Subscription: Real-time update received:', firestoreData);
        if (firestoreData) {
          setTournamentFirestoreApiKey(firestoreData.challongeApiKey || null);
          setSelectedMatchId(firestoreData.selectedMatchId !== undefined ? firestoreData.selectedMatchId : null);
          setOnDeckMatchId(firestoreData.onDeckMatchId !== undefined ? firestoreData.onDeckMatchId : null);
          setQueueingMatchId(firestoreData.queueingMatchId !== undefined ? firestoreData.queueingMatchId : null);

          setTimerGreenThresholdMinutes(firestoreData.timerGreenThresholdMinutes !== undefined ? firestoreData.timerGreenThresholdMinutes : 22);
          setYoutubeStreamLink(firestoreData.youtubeStreamLink || null);

          const currentSyncTimestamp = firestoreData.lastChallongeSync instanceof Date ? firestoreData.lastChallongeSync.getTime() : 0;
          const lastRefSyncTimestamp = lastChallongeSyncRef.current instanceof Date ? lastChallongeSyncRef.current.getTime() : 0;

          if (currentSyncTimestamp > lastRefSyncTimestamp) {
              console.log("useTournamentData Firestore Subscription: lastChallongeSync changed. Refetching Challonge data...");
              lastChallongeSyncRef.current = firestoreData.lastChallongeSync;

              const apiKeyToUse = firestoreData.challongeApiKey || userChallongeApiKey;
              const userIdToUse = user?.uid || 'anonymous';

              if (apiKeyToUse) {
                  try {
                      await fetchChallongeData(apiKeyToUse, userIdToUse);
                      console.log("useTournamentData Firestore Subscription: Challonge data refetched successfully.");
                  } catch (err) {
                      console.error("useTournamentData Firestore Subscription: Error refetching Challonge data:", err);
                  }
              } else {
                  console.warn("useTournamentData Firestore Subscription: No API key to refetch Challonge data.");
              }
          }

          if (firestoreData.robots) {
            setRobots(prevRobots => {
                const mergedRobotsMap = new Map<number, Robot>(prevRobots.map(robot => [robot.challongeId, robot]));

                const updatedRobots: Robot[] = Object.values(firestoreData.robots).map(
                    (firestoreRobot: any) => {
                        const existingRobot = mergedRobotsMap.get(firestoreRobot.challongeId);
                        const lastMatchDate = firestoreRobot.lastMatch instanceof Timestamp ? firestoreRobot.lastMatch.toDate() : (firestoreRobot.lastMatch instanceof Date ? firestoreRobot.lastMatch : null);

                        return {
                            ...existingRobot,
                            ...firestoreRobot,
                            lastMatch: lastMatchDate,
                        };
                    }
                );
                const finalRobotsMap = new Map<number, Robot>(updatedRobots.map(robot => [robot.challongeId, robot]));
                prevRobots.forEach(prevRobot => {
                    if (!finalRobotsMap.has(prevRobot.challongeId)) {
                        finalRobotsMap.set(prevRobot.challongeId, prevRobot);
                    }
                });
                return Array.from(finalRobotsMap.values());
            });
            console.log("useTournamentData Firestore Subscription: Robots state updated from subscription.");
          }

        } else {
          console.warn('useTournamentData Firestore Subscription: Tournament data not found in Firestore during update.');
          setError('Tournament data not found.');
          setRobots([]);
          setMatches([]);
          setAvailableMatches([]);
          setSelectedMatchId(null);
          setOnDeckMatchId(null);
          setQueueingMatchId(null);
          setTournamentName('');
          setChallongeIdentifier(null);
          setTournamentFirestoreApiKey(null);
          setTimerGreenThresholdMinutes(22);
          setYoutubeStreamLink(null);
        }
      },
      (err) => {
        console.error('useTournamentData Firestore Subscription: Firestore subscription error:', err);
        setError(`Real-time update error: ${err.message}`);
      }
    );

    return () => {
      console.log(`useTournamentData Firestore Subscription: Unsubscribing from Firestore updates for tournament ${tournamentId}.`);
      unsubscribe();
    };
  }, [tournamentId, isInitialDataLoaded, fetchChallongeData, user, userChallongeApiKey]);


  // --- Authorization Check Effect ---
  useEffect(() => {
      console.log("useTournamentData Authorization Check Effect triggered.", { user: user?.uid, userChallongeApiKey, tournamentFirestoreApiKey, isAuthLoading });
      const authorized = !isAuthLoading && user !== null && userChallongeApiKey !== null && tournamentFirestoreApiKey !== null && userChallongeApiKey === tournamentFirestoreApiKey;
      setIsAuthorized(authorized);
      console.log("useTournamentData Authorization Check:", { user: user?.uid, userChallongeApiKey, tournamentFirestoreApiKey, isAuthorized: authorized });

  }, [user, userChallongeApiKey, tournamentFirestoreApiKey, isAuthLoading]);


  // --- Timer Effect for timeSinceLastMatch ---
  useEffect(() => {
    console.log("useTournamentData Timer Effect triggered.");
    const intervalId = setInterval(() => {
      setRobots((prevRobots) =>
        prevRobots.map((robot) => ({
          ...robot,
          timeSinceLastMatch: calculateTimeSince(robot.lastMatch),
        }))
      );
    }, 1000);

    return () => {
       console.log("useTournamentData Timer Effect: Cleaning up interval.");
       clearInterval(intervalId);
    }
  }, []);

  // --- Keep-Alive Effect for Firestore Connection ---
  // This effect periodically fetches the tournament document to keep the browser tab active
  // and ensure the Firestore real-time listener doesn't get suspended.
  useEffect(() => {
    if (!tournamentId) {
      console.log("Keep-alive effect: No tournamentId, skipping.");
      return;
    }

    console.log(`Keep-alive effect: Setting up periodic Firestore fetch for tournament ${tournamentId}.`);
    // Fetch the document every 5 minutes (300,000 milliseconds)
    const intervalId = setInterval(async () => {
      try {
        console.log(`Keep-alive: Fetching tournament document ${tournamentId} to keep connection alive.`);
        // Just fetching the document is enough to keep the connection active.
        // The onSnapshot listener will handle actual data updates.
        await getFirestoreTournamentData(tournamentId);
      } catch (err) {
        console.error("Keep-alive: Error fetching document:", err);
      }
    }, 5 * 60 * 1000); // Every 5 minutes

    return () => {
      console.log(`Keep-alive effect: Clearing interval for tournament ${tournamentId}.`);
      clearInterval(intervalId);
    };
  }, [tournamentId]); // Re-run if tournamentId changes


  // --- Actions ---

  /**
   * Reports the winner of the currently selected match.
   * @param winnerId The Challonge participant ID of the winner.
   */
  const reportWinner = useCallback(async (winnerId: number) => {
    console.log(`useTournamentData Action: reportWinner called with winnerId ${winnerId}.`);
    if (!selectedMatchId || !user || !tournamentId || !tournamentFirestoreApiKey || !isAuthorized) {
      console.warn("useTournamentData Action: Cannot report winner: Missing required data or not authorized.");
      if (!isAuthorized) setError("You are not authorized to report results for this tournament.");
      return;
    }

    try {
      console.log(`useTournamentData Action: Reporting winner ${winnerId} for match ${selectedMatchId} in tournament ${tournamentId} to Challonge.`);
      await reportMatchWinnerToChallonge(tournamentFirestoreApiKey, tournamentId, selectedMatchId, winnerId, '0-0', user.uid);
      console.log("useTournamentData Action: Winner reported to Challonge successfully.");

      const match = matches.find((m) => m.id === selectedMatchId);
      const loserId = match?.player1_id === winnerId ? match?.player2_id : match?.player1_id;

      const now = new Date();
      const updates: { [key: string]: any } = {};
      updates[`${TOURNAMENT_FIELDS.ROBOTS}.${winnerId}.${'lastMatch'}`] = now;
      if (loserId) {
           updates[`${TOURNAMENT_FIELDS.ROBOTS}.${loserId}.${'lastMatch'}`] = now;
      }

      updates[TOURNAMENT_FIELDS.LAST_CHALLONGE_SYNC] = now;
      console.log("useTournamentData Action: Updating last match timestamps and lastChallongeSync in Firestore:", updates);
      await updateFirestoreTournamentData(tournamentId, updates);
      console.log("useTournamentData Action: Last match timestamps and Challonge sync timestamp updated in Firestore.");

      console.log("useTournamentData Action: Moving matches in the queue...");
      await updateFirestoreTournamentData(tournamentId, {
          [TOURNAMENT_FIELDS.SELECTED_MATCH_ID]: onDeckMatchId || null,
          [TOURNAMENT_FIELDS.ON_DECK_MATCH_ID]: queueingMatchId || null,
          [TOURNAMENT_FIELDS.QUEUEING_MATCH_ID]: null,
      });
      console.log("useTournamentData Action: Match queue updated in Firestore.");

    } catch (err: any) {
      console.error('useTournamentData Action: Error reporting winner:', err);
      setError(`Failed to report winner: ${err.message}`);
    }
  }, [selectedMatchId, onDeckMatchId, queueingMatchId, user, tournamentId, tournamentFirestoreApiKey, matches, isAuthorized]);

  /**
   * Updates the selected match ID in Firestore.
   * @param matchId The ID of the match to set as selected.
   */
  const updateSelectedMatch = useCallback(async (matchId: number | null) => {
      console.log(`useTournamentData Action: updateSelectedMatch called with matchId ${matchId}.`);
      if (!tournamentId || !isAuthorized) {
          console.warn("useTournamentData Action: Cannot update selected match: Missing tournament ID or not authorized.");
          if (!isAuthorized) setError("You are not authorized to update the match queue for this tournament.");
          return;
      }
       try {
           await updateFirestoreTournamentData(tournamentId, { [TOURNAMENT_FIELDS.SELECTED_MATCH_ID]: matchId });
           console.log("useTournamentData Action: Selected match updated in Firestore.");
       } catch (err: any) {
           console.error('useTournamentData Action: Error updating selected match:', err);
           setError(`Failed to update selected match: ${err.message}`);
       }
  }, [tournamentId, isAuthorized]);

   /**
   * Updates the on-deck match ID in Firestore.
   * @param matchId The ID of the match to set as on-deck.
   */
  const updateOnDeckMatch = useCallback(async (matchId: number | null) => {
       console.log(`useTournamentData Action: updateOnDeckMatch called with matchId ${matchId}.`);
       if (!tournamentId || !isAuthorized) {
            console.warn("useTournamentData Action: Cannot update on-deck match: Missing tournament ID or not authorized.");
             if (!isAuthorized) setError("You are not authorized to update the match queue for this tournament.");
            return;
       }
       try {
           await updateFirestoreTournamentData(tournamentId, { [TOURNAMENT_FIELDS.ON_DECK_MATCH_ID]: matchId });
           console.log("useTournamentData Action: On-deck match updated in Firestore.");
       } catch (err: any) {
           console.error('useTournamentData Action: Error updating on-deck match:', err);
           setError(`Failed to update on-deck match: ${err.message}`);
       }
  }, [tournamentId, isAuthorized]);

   /**
   * Updates the queueing match ID in Firestore.
   * @param matchId The ID of the match to set as queueing.
   */
  const updateQueueingMatch = useCallback(async (matchId: number | null) => {
       console.log(`useTournamentData Action: updateQueueingMatch called with matchId ${matchId}.`);
       if (!tournamentId || !isAuthorized) {
            console.warn("useTournamentData Action: Cannot update queueing match: Missing tournament ID or not authorized.");
             if (!isAuthorized) setError("You are not authorized to update the match queue for this tournament.");
            return;
       }
       try {
           await updateFirestoreTournamentData(tournamentId, { [TOURNAMENT_FIELDS.QUEUEING_MATCH_ID]: matchId });
           console.log("useTournamentData Action: Queueing match updated in Firestore.");
       } catch (err: any) {
           console.error('useTournamentData Action: Error updating queueing match:', err);
           setError(`Failed to update queueing match: ${err.message}`);
       }
  }, [tournamentId, isAuthorized]);

  /**
   * Updates the tournament's settings (timer threshold) in Firestore.
   * @param settings An object containing the settings to update.
   */
  const updateTournamentSettings = useCallback(async (settings: { timerGreenThresholdMinutes?: number, youtubeStreamLink?: string }) => {
    console.log("useTournamentData Action: updateTournamentSettings called with:", settings);
    if (!tournamentId || !isAuthorized) {
        console.warn("useTournamentData Action: Cannot update settings: Missing tournament ID or not authorized.");
        setError("You are not authorized to update tournament settings.");
        return;
    }

    const updates: { [key: string]: any } = {};
    if (settings.timerGreenThresholdMinutes !== undefined) {
        updates[TOURNAMENT_FIELDS.TIMER_GREEN_THRESHOLD_MINUTES] = settings.timerGreenThresholdMinutes;
        updates[TOURNAMENT_FIELDS.YOUTUBE_STREAM_LINK] = settings.youtubeStreamLink || null;
    }

    if (Object.keys(updates).length === 0) {
        console.log("useTournamentData Action: No settings to update.");
        return;
    }

    try {
        await updateFirestoreTournamentData(tournamentId, updates);
        console.log("useTournamentData Action: Tournament settings updated in Firestore.");
    } catch (err: any) {
        console.error("useTournamentData Action: Error updating tournament settings:", err);
        setError(`Failed to update settings: ${err.message}`);
    }
  }, [tournamentId, isAuthorized]);

  /**
   * Resumes a robot's timer from a specified number of minutes ago.
   * This calculates the new lastMatch timestamp and updates it in Firestore.
   * @param robotId The Challonge ID of the robot.
   * @param minutesAgo The number of minutes ago to set the timer to.
   */
  const resumeRobotTimer = useCallback(async (robotId: number, minutesAgo: number) => {
    console.log(`useTournamentData Action: resumeRobotTimer called for robot ${robotId}, minutesAgo: ${minutesAgo}.`);
    if (!tournamentId || !isAuthorized) {
        console.warn("useTournamentData Action: Cannot resume timer: Missing tournament ID or not authorized.");
        setError("You are not authorized to resume robot timers.");
        return;
    }

    try {
        const now = new Date();
        const newLastMatchDate = new Date(now.getTime() - (minutesAgo * 60 * 1000));

        const updates: { [key: string]: any } = {};
        updates[`${TOURNAMENT_FIELDS.ROBOTS}.${robotId}.${'lastMatch'}`] = newLastMatchDate;

        await updateFirestoreTournamentData(tournamentId, updates);
        console.log(`useTournamentData Action: Robot ${robotId} timer resumed to ${minutesAgo} minutes ago.`);
    } catch (err: any) {
        console.error(`useTournamentData Action: Error resuming robot ${robotId} timer:`, err);
        setError(`Failed to resume timer: ${err.message}`);
    }
  }, [tournamentId, isAuthorized]);


  // Return all relevant data and actions
  return {
    tournamentId,
    tournamentName,
    challongeIdentifier,
    tournamentState,
    robots,
    matches,
    availableMatches,
    selectedMatchId,
    onDeckMatchId,
    queueingMatchId,
    loading,
    error,
    isAuthorized,
    timerGreenThresholdMinutes,
    youtubeStreamLink,
    reportWinner,
    updateSelectedMatch,
    updateOnDeckMatch,
    updateQueueingMatch,
    updateTournamentSettings,
    resumeRobotTimer,
  };
};

// src/components/api/FirestoreService.ts

import { getFirestore, doc, getDoc, setDoc, updateDoc, onSnapshot, DocumentData, DocumentReference, Unsubscribe, Timestamp } from 'firebase/firestore';
import { FirestoreTournamentData, Robot } from '../../types'; // Import necessary types
import { TOURNAMENTS_COLLECTION, USERS_COLLECTION, TOURNAMENT_FIELDS, USER_FIELDS } from '../constants/FirestoreConstants'; // Import constants

const db = getFirestore(); // Get Firestore instance

/**
 * Gets a reference to a specific tournament document in Firestore.
 * @param tournamentId The ID of the tournament.
 * @returns A DocumentReference for the tournament.
 */
const getTournamentDocRef = (tournamentId: string): DocumentReference<DocumentData> => {
  return doc(db, TOURNAMENTS_COLLECTION, tournamentId);
};

/**
 * Gets a reference to a specific user document in Firestore.
 * @param userId The ID of the user.
 * @returns A DocumentReference for the user.
 */
const getUserDocRef = (userId: string): DocumentReference<DocumentData> => {
  return doc(db, USERS_COLLECTION, userId);
};


/**
 * Fetches a tournament document from Firestore.
 * @param tournamentId The ID of the tournament.
 * @returns A promise that resolves with the tournament data, or undefined if the document doesn't exist.
 * @throws An error if fetching fails.
 */
export const getFirestoreTournamentData = async (tournamentId: string): Promise<FirestoreTournamentData | undefined> => {
  try {
    const docRef = getTournamentDocRef(tournamentId);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      // Cast the data to the expected interface
      return docSnap.data() as FirestoreTournamentData;
    } else {
      return undefined; // Document does not exist
    }
  } catch (error) {
    console.error(`Error fetching tournament ${tournamentId} from Firestore:`, error);
    throw new Error(`Failed to fetch tournament data: ${(error as Error).message}`);
  }
};

/**
 * Sets the initial data for a tournament document in Firestore.
 * This is typically used when the tournament data is first fetched from Challonge.
 * @param tournamentId The ID of the tournament.
 * @param data The initial data to set.
 * @throws An error if setting the document fails.
 */
export const setFirestoreTournamentData = async (tournamentId: string, data: FirestoreTournamentData): Promise<void> => {
  try {
    const docRef = getTournamentDocRef(tournamentId);
    await setDoc(docRef, data);
    console.log(`Tournament ${tournamentId} initial data set in Firestore.`);
  } catch (error) {
    console.error(`Error setting tournament ${tournamentId} in Firestore:`, error);
    throw new Error(`Failed to initialize tournament data: ${(error as Error).message}`);
  }
};

/**
 * Updates specific fields in a tournament document in Firestore.
 * @param tournamentId The ID of the tournament.
 * @param updates An object containing the fields to update.
 * @throws An error if updating the document fails.
 */
export const updateFirestoreTournamentData = async (tournamentId: string, updates: Partial<FirestoreTournamentData>): Promise<void> => {
  try {
    const docRef = getTournamentDocRef(tournamentId);
    // Firestore updateDoc accepts Partial updates
    await updateDoc(docRef, updates as { [key: string]: any });
    console.log(`Tournament ${tournamentId} data updated in Firestore.`);
  } catch (error) {
    console.error(`Error updating tournament ${tournamentId} in Firestore:`, error);
    throw new Error(`Failed to update tournament data: ${(error as Error).message}`);
  }
};

/**
 * Subscribes to real-time updates for a tournament document in Firestore.
 * @param tournamentId The ID of the tournament.
 * @param callback A function to call with the updated tournament data whenever it changes.
 * @param onError A function to call if an error occurs during the subscription.
 * @returns An unsubscribe function to stop listening for updates.
 */
export const subscribeToTournamentUpdates = (
  tournamentId: string,
  callback: (data: FirestoreTournamentData | undefined) => void,
  onError: (error: Error) => void
): Unsubscribe => {
  const docRef = getTournamentDocRef(tournamentId);

  const unsubscribe = onSnapshot(
    docRef,
    (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data() as FirestoreTournamentData;
        const convertedData: FirestoreTournamentData = {
            ...data,
            // Correctly convert Timestamp to Date
            createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : (data.createdAt instanceof Date ? data.createdAt : null),
            lastChallongeSync: data.lastChallongeSync instanceof Timestamp ? data.lastChallongeSync.toDate() : (data.lastChallongeSync instanceof Date ? data.lastChallongeSync : null),
            robots: Object.fromEntries(
                Object.entries(data.robots || {}).map(([id, robot]: [string, any]) => [
                    id,
                    {
                        ...robot,
                        lastMatch: robot.lastMatch instanceof Timestamp ? robot.lastMatch.toDate() : (robot.lastMatch instanceof Date ? robot.lastMatch : null),
                    },
                ])
            ) as { [challongeId: number]: Robot },
            // New fields, ensure they are handled if they exist
            timerGreenThresholdMinutes: data.timerGreenThresholdMinutes,
            youtubeStreamLink: data.youtubeStreamLink,
            // Removed: reportedMatchTimestamps: data.reportedMatchTimestamps,
        };
        callback(convertedData);
      } else {
        callback(undefined); // Document no longer exists
      }
    },
    (error) => {
      console.error(`Error in Firestore subscription for tournament ${tournamentId}:`, error);
      onError(error);
    }
  );

  return unsubscribe; // Return the function to stop the subscription
};

/**
 * Fetches a user document from Firestore to get their Challonge API key.
 * @param userId The ID of the user.
 * @returns A promise that resolves with the user's Challonge API key, or null if not found.
 * @throws An error if fetching fails.
 */
export const getUserChallongeApiKey = async (userId: string): Promise<string | null> => {
  try {
    const userDocRef = getUserDocRef(userId); // Use the new getUserDocRef
    const userDocSnap = await getDoc(userDocRef);

    if (userDocSnap.exists()) {
      const userData = userDocSnap.data();
      return userData?.[USER_FIELDS.CHALLONGE_API_KEY] || null;
    } else {
      console.warn(`User document not found for user ID: ${userId}`);
      return null;
    }
  } catch (error) {
    console.error(`Error fetching Challonge API key for user ${userId}:`, error);
    throw new Error(`Failed to fetch user API key: ${(error as Error).message}`);
  }
};

/**
 * Updates specific fields in a user document in Firestore.
 * @param userId The ID of the user.
 * @param updates An object containing the fields to update.
 * @throws An error if updating the document fails.
 */
export const updateUserFirestoreData = async (userId: string, updates: { [key: string]: any }): Promise<void> => {
  try {
    const userDocRef = getUserDocRef(userId); // Use the new getUserDocRef
    await updateDoc(userDocRef, updates);
    console.log(`User ${userId} data updated in Firestore.`);
  } catch (error) {
    console.error(`Error updating user ${userId} in Firestore:`, error);
    throw new Error(`Failed to update user data: ${(error as Error).message}`);
  }
};

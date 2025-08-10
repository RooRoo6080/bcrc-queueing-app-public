// src/components/hooks/AuthHooks.ts

import { useState, useEffect } from 'react';
import { getAuth, onAuthStateChanged, User } from 'firebase/auth';
import { getFirestore, doc, getDoc } from 'firebase/firestore';
import { USERS_COLLECTION, USER_FIELDS } from '../constants/FirestoreConstants'; // Import constants

/**
 * Custom hook to manage Firebase Authentication state and fetch user-specific data.
 * It also tracks if the initial authentication state check is complete.
 * @returns An object containing the current authenticated user, their Challonge API key,
 * and a boolean indicating if the initial auth check is still loading.
 */
export const useAuth = () => {
  // State to hold the authenticated user
  const [user, setUser] = useState<User | null>(null);
  // State to hold the user's Challonge API key
  const [challongeApiKey, setChallongeApiKey] = useState<string | null>(null);
  // State to track if the initial auth state check is still loading
  const [isAuthLoading, setIsAuthLoading] = useState(true); // Start as true

  // Get Firebase Auth and Firestore instances
  // These calls are safe here because index.tsx guarantees Firebase is initialized first.
  const auth = getAuth();
  const db = getFirestore();

  useEffect(() => {
    console.log("useAuth useEffect: Setting up auth state listener.");
    // Subscribe to authentication state changes
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      // console.log("useAuth: onAuthStateChanged fired. User:", currentUser ? currentUser.uid : 'null');
      setUser(currentUser); // Update user state

      if (currentUser) {
        // If a user is logged in, fetch their Challonge API key from Firestore
        const userDocRef = doc(db, USERS_COLLECTION, currentUser.uid);
        try {
          const userSnap = await getDoc(userDocRef);
          if (userSnap.exists()) {
            const userData = userSnap.data();
            // Assuming the API key is stored under 'challonge_api_key'
            setChallongeApiKey(userData?.[USER_FIELDS.CHALLONGE_API_KEY] || null);
            console.log("useAuth: Fetched user API key.");
          } else {
            console.warn('useAuth: User document not found in Firestore.');
            setChallongeApiKey(null);
          }
        } catch (error) {
          console.error('useAuth: Error fetching user Challonge API key:', error);
          setChallongeApiKey(null);
        }
      } else {
        // If no user is logged in, clear the API key state
        setChallongeApiKey(null);
        console.log("useAuth: User logged out, clearing API key.");
      }

      // Set loading to false once the initial auth state has been determined
      // This happens after the first time onAuthStateChanged fires.
      setIsAuthLoading(false);
      console.log("useAuth: Initial auth check complete. isAuthLoading set to false.");
    });

    // Cleanup subscription on component unmount
    return () => {
      console.log("useAuth useEffect: Cleaning up auth state listener.");
      unsubscribe();
    }
  }, [auth, db]); // Depend on auth and db instances

  // Return the user, their API key, and the loading state
  return { user, challongeApiKey, isAuthLoading };
};

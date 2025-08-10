import { useEffect, useState } from "react";
import { getFirestore, doc, getDoc, setDoc } from "firebase/firestore";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import { Robot } from "../types/Robot";

interface InitializeTournamentProps {
  tournamentId: string | undefined;
  onRobotsInitialized: (robots: Robot[]) => void; // Callback to pass robots to parent
  onError: (error: string) => void; // Callback for error handling
}

const InitializeTournament: React.FC<InitializeTournamentProps> = ({
  tournamentId,
  onRobotsInitialized,
  onError,
}) => {
  // console.log("InitializeTournament component is rendering");
  const [loading, setLoading] = useState(true);
  const db = getFirestore();
  const auth = getAuth();
  const user = auth.currentUser;
  // const [idToken, setIdToken] = useState<string | null>(null); // REMOVE THIS

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      console.log("onAuthStateChanged triggered");
      if (user) {
        console.log("User is logged in");
        // No need to set the token here anymore
      } else {
        console.log("User is not logged in");
        // No need to set the token here anymore
      }
    });

    return () => unsubscribe(); // Cleanup subscription on unmount
  }, [auth]);

  useEffect(() => {
    const initializeTournamentData = async () => {
      if (!tournamentId) {
        console.log("No tournamentId provided");
        onError("No tournament ID.");
        return;
      }

      setLoading(true);
      console.log(
        "Initializing tournament data for tournamentId:",
        tournamentId
      );

      try {
        const tournamentDocRef = doc(db, "tournaments", tournamentId);
        console.log("Fetching tournament document with ref:", tournamentDocRef);
        const tournamentDocSnap = await getDoc(tournamentDocRef);

        console.log(
          "Tournament document snapshot exists:",
          tournamentDocSnap.exists()
        );
        console.log("user: ", user);
        // console.log("idToken: ", idToken); // REMOVE THIS

        if (!tournamentDocSnap.exists() && user) {
          // CHECK USER, NOT IDTOKEN
          console.log(
            "Tournament document does not exist, fetching Challonge API key"
          );
          const userDocRef = doc(db, "users", user.uid);
          console.log("Fetching user document with ref:", userDocRef);
          const userDocSnap = await getDoc(userDocRef);
          console.log("User document snapshot:", userDocSnap);
          const challongeApiKey = userDocSnap.data()?.challonge_api_key;

          console.log("Challonge API key:", challongeApiKey);

          if (!challongeApiKey) {
            console.log("No Challonge API key found, calling onError");
            onError("No Challonge API key found");
            return;
          }

          // FETCH THE TOKEN HERE, INSIDE THE FUNCTION
          let idToken = null;
          try {
            idToken = await user.getIdToken();
            console.log(
              "ID Token fetched inside initializeTournamentData:",
              idToken
            );
          } catch (error) {
            console.error("Error fetching ID token:", error);
            onError("Could not fetch ID token.");
            return;
          }

          const participantsUrl = `https://us-central1-bcrc-queueing.cloudfunctions.net/challongeProxy?api_key=${challongeApiKey}&tournament_id=${tournamentId}/participants`;
          console.log("Fetching participants from:", participantsUrl);

          const participantsResponse = await fetch(participantsUrl, {
            method: "GET",
            mode: "cors",
            headers: {
              Authorization: `Bearer ${idToken}`,
              "Content-Type": "application/json",
            },
          });

          console.log(
            "Participants response status:",
            participantsResponse.status
          );
          console.log("Response: ", participantsResponse);

          if (!participantsResponse.ok) {
            console.log(
              "Participants response not OK, calling onError with status:",
              participantsResponse.status
            );
            onError("Failed to fetch participants from Challonge");
            return;
          }

          // const rawResponse = await participantsResponse.text();
          // console.log("Raw participants response:", rawResponse);

          const participantsData = await participantsResponse.json();
          console.log(
            "Participants data received:",
            JSON.stringify(participantsData, null, 2)
          );

          const initialRobots: Robot[] = participantsData.map(
            (participant: any) => {
              // console.log("Mapping participant:", participant);
              // console.log("Participant name:", participant.participant.name);
              // console.log("Participant ID:", participant.participant.id);
              return {
                name: participant.participant.name,
                lastMatch: null,
                challongeId: participant.participant.id,
              };
            }
          );

          console.log("Initial robots data:", initialRobots);

          console.log("Calling setDoc for tournamentId:", tournamentId);
          await setDoc(tournamentDocRef, {
            robots: initialRobots.reduce((acc: any, robot) => {
              acc[robot.challongeId] = robot;
              return acc;
            }, {}),
            createdAt: new Date(),
            createdBy: user.uid,
            challongeApiKey: challongeApiKey, // Store the API key
          })
            .then(() => {
              console.log(
                "setDoc successfully called for tournamentId:",
                tournamentId
              );
            })
            .catch((error) => {
              console.error(
                "Error calling setDoc for tournamentId:",
                tournamentId,
                error
              );
              onError(`Failed to initialize tournament data: ${error.message}`);
            });

          console.log("NOT Calling onRobotsInitialized with:", initialRobots);
          // onRobotsInitialized(initialRobots); // Pass robots to parent
        } else {
          const tournamentData = tournamentDocSnap.data();
          console.log("Tournament data from snapshot:", tournamentData);
          // Ensure robots are converted to an array and lastMatch is converted to Date
          const robotsArray = Object.values(tournamentData?.robots || {}).map(
            (robot: any) => {
              console.log("Mapping robot from tournament data:", robot);
              return {
                ...robot,
                lastMatch: robot.lastMatch
                  ? new Date(robot.lastMatch.seconds * 1000)
                  : null,
              };
            }
          ) as Robot[];
          console.log("Robots array:", robotsArray);
          console.log("Calling onRobotsInitialized with:", robotsArray);
          onRobotsInitialized(robotsArray); // Pass robots to parent
        }
      } catch (error: any) {
        console.error("Error during initialization:", error);
        onError(error.message);
      } finally {
        console.log("Initialization complete, setting loading to false");
        setLoading(false);
      }
    };

    initializeTournamentData();
  }, [tournamentId, db, user, onRobotsInitialized, onError]); // REMOVE IDTOKEN

  return loading ? <div>Loading...</div> : null; // Render loading indicator
};

export default InitializeTournament;
// src/components/utils/MatchHelpers.ts

import { Robot, Match } from '../../types'; // Import necessary types

/**
 * Finds a robot's name by their Challonge participant ID.
 * @param robots The array of Robot objects.
 * @param participantId The Challonge participant ID to search for.
 * @returns The robot's name or "TBD" if not found.
 */
export const getRobotName = (robots: Robot[], participantId: number | null | undefined): string => {
  // Handle null or undefined participantId gracefully
  if (participantId === null || participantId === undefined) {
    return "TBD";
  }
  const robot = robots.find((robot) => robot.challongeId === participantId);
  return robot?.name || "TBD";
};

/**
 * Formats a round number into a human-readable string (e.g., "UB 1", "LB 2").
 * @param round The round number from the Challonge API.
 * @returns The formatted round string.
 */
export const formatRoundString = (round: number): string => {
  if (round > 0) {
    return `UB ${round}`; // Upper Bracket
  } else if (round < 0) {
    return `LB ${Math.abs(round)}`; // Lower Bracket
  } else {
    return "Round 0"; // Should not typically happen in standard brackets
  }
};

/**
 * Calculates the time difference in milliseconds between the current time and a given timestamp.
 * @param timestamp The Date object representing the past timestamp.
 * @returns The time difference in milliseconds, or 0 if the timestamp is null or in the future.
 */
export const calculateTimeSince = (timestamp: Date | null): number => {
  if (!timestamp) return 0;
  const diff = new Date().getTime() - timestamp.getTime();
  return Math.max(0, diff); // Ensure the result is not negative
};

/**
 * Formats time in milliseconds into a "minutes:seconds" string.
 * @param milliseconds The time duration in milliseconds.
 * @returns The formatted time string.
 */
export const formatTime = (milliseconds: number): string => {
  const totalSeconds = Math.floor(milliseconds / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = (totalSeconds % 60).toFixed(0).padStart(2, "0");
  return `${minutes}:${seconds}`;
};

/**
 * Formats a match option string for display in a dropdown, including player names and their time since last match.
 * @param match The Match object.
 * @param robots The array of Robot objects to find player names and times.
 * @returns The formatted match option string.
 */
export const formatMatchOption = (match: Match, robots: Robot[]): string => {
  const player1 = robots.find((robot) => robot.challongeId === match.player1_id);
  const player2 = robots.find((robot) => robot.challongeId === match.player2_id);

  const player1Time = player1?.timeSinceLastMatch || 0;
  const player2Time = player2?.timeSinceLastMatch || 0;

  const player1TimeFormatted = player1?.lastMatch !== null ? formatTime(player1Time) : "--:--";
  const player2TimeFormatted = player2?.lastMatch !== null ? formatTime(player2Time) : "--:--";

  const player1Name = getRobotName(robots, match.player1_id);
  const player2Name = getRobotName(robots, match.player2_id);


  return `${player1Name} - ${player1TimeFormatted} ᵛˢ ${player2Name} - ${player2TimeFormatted}`;
};

/**
 * Sorts an array of matches based on the minimum time since last match of the participants, in descending order.
 * Matches with participants who haven't played recently will appear higher.
 * @param matches The array of Match objects to sort.
 * @param robots The array of Robot objects to get timeSinceLastMatch data.
 * @returns A new array of matches sorted by time.
 */
export const sortMatchesByTime = (matches: Match[], robots: Robot[]): Match[] => {
  // Create a copy to avoid mutating the original array
  const sortableMatches = [...matches];

  return sortableMatches.sort((a, b) => {
    const player1A = robots.find((robot) => robot.challongeId === a.player1_id);
    const player2A = robots.find((robot) => robot.challongeId === a.player2_id);
    const player1B = robots.find((robot) => robot.challongeId === b.player1_id);
    const player2B = robots.find((robot) => robot.challongeId === b.player2_id);

    const timeA1 = player1A?.timeSinceLastMatch || 0;
    const timeA2 = player2A?.timeSinceLastMatch || 0;
    const timeB1 = player1B?.timeSinceLastMatch || 0;
    const timeB2 = player2B?.timeSinceLastMatch || 0;

    // Consider the minimum time of the two players in the match
    const minTimeA = Math.min(timeA1, timeA2);
    const minTimeB = Math.min(timeB1, timeB2);

    return minTimeB - minTimeA; // Sort in descending order (longest time first)
  });
};

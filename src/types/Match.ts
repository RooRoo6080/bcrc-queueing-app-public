export interface Match {
  id: number;
  player1_id: number; // Challonge participant ID for player 1
  player2_id: number; // Challonge participant ID for player 2
  winner_id: number | null; // Challonge participant ID of the winner, or null if not finished
  state: string; // e.g., "open", "complete", "pending"
  round: number; // Round number (positive for winners bracket, negative for losers bracket)
  // Add any other relevant match properties from Challonge API if needed
}

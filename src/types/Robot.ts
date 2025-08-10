export interface Robot {
  name: string;
  lastMatch: Date | null;
  timeSinceLastMatch?: number;
  challongeId: number;
}

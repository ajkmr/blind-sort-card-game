export type Suit = 'spades' | 'hearts' | 'diamonds' | 'clubs' | 'joker';

export type StandardSuit = Exclude<Suit, 'joker'>;

export type AceMode = 'low' | 'high';

export type GameStatus = 'idle' | 'playing' | 'won' | 'lost';

export interface Card {
  id: string;
  suit: Suit;
  /** 1 = Ace, 2-10 = pip cards, 11 = J, 12 = Q, 13 = K, 'joker' = Wild Joker */
  rank: number | 'joker';
  jokerColor?: 'red' | 'black';
  faceUp: boolean;
}

export interface GameStats {
  gamesPlayed: number;
  wins: number;
  losses: number;
  currentStreak: number;
  bestStreak: number;
  bestTimeSeconds: number | null;
  fewestMoves: number | null;
}

export interface GamePreferences {
  aceMode: AceMode;
  muted: boolean;
}

export const GRID_ROWS = 4;
export const GRID_COLS = 3;
export const TOTAL_SLOTS = GRID_ROWS * GRID_COLS;

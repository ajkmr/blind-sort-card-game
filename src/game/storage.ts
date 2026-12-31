import {
  type BoardTheme,
  type CardStyle,
  type GamePreferences,
  type GameStats,
} from '../types/game';

const STATS_KEY = 'blind-sort:stats:v1';
const PREFS_KEY = 'blind-sort:prefs:v1';

const VALID_BOARD_THEMES: BoardTheme[] = [
  'classic',
  'minimal-light',
  'minimal-dark',
  'library',
  'arcade',
  'nature',
  'marble',
];

const VALID_CARD_STYLES: CardStyle[] = [
  'classic',
  'modern',
  'vintage',
  'arcade',
  'nature',
  'marble',
];

export const DEFAULT_STATS: GameStats = {
  gamesPlayed: 0,
  wins: 0,
  losses: 0,
  currentStreak: 0,
  bestStreak: 0,
  bestTimeSeconds: null,
  fewestMoves: null,
};

export const DEFAULT_PREFS: GamePreferences = {
  aceMode: 'low',
  muted: false,
  boardTheme: 'classic',
  cardStyle: 'classic',
};

export function loadStats(): GameStats {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return { ...DEFAULT_STATS };
    const parsed = JSON.parse(raw) as Partial<GameStats>;
    return {
      gamesPlayed: typeof parsed.gamesPlayed === 'number' ? parsed.gamesPlayed : 0,
      wins: typeof parsed.wins === 'number' ? parsed.wins : 0,
      losses: typeof parsed.losses === 'number' ? parsed.losses : 0,
      currentStreak: typeof parsed.currentStreak === 'number' ? parsed.currentStreak : 0,
      bestStreak: typeof parsed.bestStreak === 'number' ? parsed.bestStreak : 0,
      bestTimeSeconds:
        typeof parsed.bestTimeSeconds === 'number' ? parsed.bestTimeSeconds : null,
      fewestMoves: typeof parsed.fewestMoves === 'number' ? parsed.fewestMoves : null,
    };
  } catch {
    return { ...DEFAULT_STATS };
  }
}

export function saveStats(stats: GameStats): void {
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

export function recordGameOutcome(
  prev: GameStats,
  won: boolean,
  elapsedSeconds: number,
  moves: number,
): GameStats {
  const nextStreak = won ? prev.currentStreak + 1 : 0;
  const next: GameStats = {
    gamesPlayed: prev.gamesPlayed + 1,
    wins: prev.wins + (won ? 1 : 0),
    losses: prev.losses + (won ? 0 : 1),
    currentStreak: nextStreak,
    bestStreak: Math.max(prev.bestStreak, nextStreak),
    bestTimeSeconds: won
      ? prev.bestTimeSeconds === null
        ? elapsedSeconds
        : Math.min(prev.bestTimeSeconds, elapsedSeconds)
      : prev.bestTimeSeconds,
    fewestMoves: won
      ? prev.fewestMoves === null
        ? moves
        : Math.min(prev.fewestMoves, moves)
      : prev.fewestMoves,
  };
  saveStats(next);
  return next;
}

export function loadPreferences(): GamePreferences {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return { ...DEFAULT_PREFS };
    const parsed = JSON.parse(raw) as Partial<GamePreferences>;
    return {
      aceMode: parsed.aceMode === 'high' ? 'high' : 'low',
      muted: Boolean(parsed.muted),
      boardTheme:
        parsed.boardTheme && VALID_BOARD_THEMES.includes(parsed.boardTheme)
          ? parsed.boardTheme
          : 'classic',
      cardStyle:
        parsed.cardStyle && VALID_CARD_STYLES.includes(parsed.cardStyle)
          ? parsed.cardStyle
          : 'classic',
    };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

export function savePreferences(prefs: GamePreferences): void {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage errors
  }
}

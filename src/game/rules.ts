import {
  type AceMode,
  type Card,
  GRID_COLS,
} from '../types/game';

export function getRow(index: number): number {
  return Math.floor(index / GRID_COLS);
}

export function getCol(index: number): number {
  return index % GRID_COLS;
}

/**
 * Numeric rank value for sorting comparisons.
 * Returns null for wild Jokers.
 */
export function getCardValue(card: Card, aceMode: AceMode): number | null {
  if (card.rank === 'joker') return null;
  if (card.rank === 1) return aceMode === 'high' ? 14 : 1;
  return card.rank;
}

export function getRankLabel(card: Card): string {
  if (card.rank === 'joker') return 'JKR';
  switch (card.rank) {
    case 1:
      return 'A';
    case 11:
      return 'J';
    case 12:
      return 'Q';
    case 13:
      return 'K';
    default:
      return String(card.rank);
  }
}

export function getCardShortName(card: Card): string {
  if (card.rank === 'joker') {
    return card.jokerColor === 'red' ? 'Red Joker' : 'Black Joker';
  }
  const rank = getRankLabel(card);
  const symbol: Record<string, string> = {
    spades: '♠',
    hearts: '♥',
    diamonds: '♦',
    clubs: '♣',
  };
  return `${rank}${symbol[card.suit] ?? ''}`;
}

export function isRedCard(card: Card): boolean {
  if (card.suit === 'joker') return card.jokerColor === 'red';
  return card.suit === 'hearts' || card.suit === 'diamonds';
}

/**
 * Returns the set of slot indices containing face-up non-Joker cards that
 * violate ascending reading order with any other face-up non-Joker card.
 * Jokers are wild and never cause conflicts.
 */
export function getConflictIndices(slots: Card[], aceMode: AceMode): Set<number> {
  const conflicts = new Set<number>();

  for (let i = 0; i < slots.length; i++) {
    const a = slots[i];
    if (!a.faceUp) continue;
    const valA = getCardValue(a, aceMode);
    if (valA === null) continue;

    for (let j = i + 1; j < slots.length; j++) {
      const b = slots[j];
      if (!b.faceUp) continue;
      const valB = getCardValue(b, aceMode);
      if (valB === null) continue;

      if (valA > valB) {
        conflicts.add(i);
        conflicts.add(j);
      }
    }
  }

  return conflicts;
}

export function countFaceUp(slots: Card[]): number {
  let count = 0;
  for (const card of slots) {
    if (card.faceUp) count++;
  }
  return count;
}

export function isBoardComplete(slots: Card[]): boolean {
  return slots.every((c) => c.faceUp);
}

export function isBoardSorted(slots: Card[], aceMode: AceMode): boolean {
  return getConflictIndices(slots, aceMode).size === 0;
}

/**
 * Determines whether a face-up card at `fromIndex` can legally swap with
 * the card at `toIndex`.
 */
export function isValidSwapTarget(
  slots: Card[],
  fromIndex: number,
  canSwapAnyRow: boolean,
  toIndex: number,
): boolean {
  if (fromIndex === toIndex) return false;
  const fromCard = slots[fromIndex];
  const toCard = slots[toIndex];
  if (!fromCard || !toCard) return false;
  if (!fromCard.faceUp) return false;
  if (toCard.faceUp) return false;

  if (canSwapAnyRow) return true;
  return getRow(fromIndex) === getRow(toIndex);
}

/**
 * Returns all valid face-down slot indices that `fromIndex` can swap with.
 */
export function getValidSwapTargets(
  slots: Card[],
  fromIndex: number,
  canSwapAnyRow: boolean,
): Set<number> {
  const targets = new Set<number>();
  for (let i = 0; i < slots.length; i++) {
    if (isValidSwapTarget(slots, fromIndex, canSwapAnyRow, i)) {
      targets.add(i);
    }
  }
  return targets;
}

export function hasAnyFaceDownInRow(slots: Card[], row: number): boolean {
  const start = row * GRID_COLS;
  for (let i = start; i < start + GRID_COLS; i++) {
    if (slots[i] && !slots[i].faceUp) return true;
  }
  return false;
}

export function formatTime(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

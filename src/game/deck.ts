import { type Card, type StandardSuit, TOTAL_SLOTS } from '../types/game';

const STANDARD_SUITS: StandardSuit[] = ['spades', 'hearts', 'diamonds', 'clubs'];

/**
 * Builds a complete 54-card deck (52 standard cards + Red & Black Jokers).
 */
export function createDeck(): Card[] {
  const deck: Card[] = [];

  for (const suit of STANDARD_SUITS) {
    for (let rank = 1; rank <= 13; rank++) {
      deck.push({
        id: `${suit}-${rank}`,
        suit,
        rank,
        faceUp: false,
      });
    }
  }

  deck.push({
    id: 'joker-red',
    suit: 'joker',
    rank: 'joker',
    jokerColor: 'red',
    faceUp: false,
  });

  deck.push({
    id: 'joker-black',
    suit: 'joker',
    rank: 'joker',
    jokerColor: 'black',
    faceUp: false,
  });

  return deck;
}

/**
 * Unbiased Fisher-Yates shuffle.
 */
export function shuffleDeck(cards: Card[]): Card[] {
  const shuffled = cards.map((card) => ({ ...card }));
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/**
 * Deals 12 random face-down cards from a freshly shuffled 54-card deck.
 */
export function dealBoard(): Card[] {
  const deck = shuffleDeck(createDeck());
  return deck.slice(0, TOTAL_SLOTS);
}

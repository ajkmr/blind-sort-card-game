# Blind Sort

A browser-based solitaire card puzzle created by Sujay, built with **Vite + React + TypeScript**.

## Rules

- **Setup**: 12 random cards from a 54-card deck (standard 52 + 2 wild Jokers) are dealt face down across 4 rows of 3. The remaining 42 cards are unused.
- **Reveal & Cross-Row Swap**: Click any face-down card to reveal it. A newly revealed card gets **one swap** with any face-down card in **any row** (or click it again / press **Keep Here** to leave it in place).
- **Same-Row Swaps**: After being swapped or kept, a face-up card is locked to its row, but can swap with **face-down cards in the same row** at any time. Swapped face-down cards remain face down until clicked.
- **Ace Ranking & Wild Jokers**: Toggle between **Ace Low** (`A=1 … K=13`) and **Ace High** (`2 … K=13, A=14`). Jokers are **wild** and never break ascending order.
- **Win Condition**: Once all 12 cards are face up, reading left-to-right from Row 1 through Row 4 must be non-decreasing (ties allowed in any order, even across row breaks).

## Features

- Classic emerald casino felt table with warm gold accents and crisp SVG playing cards
- Smooth 3D card flip and gliding swap animations
- Click-to-swap and drag-and-drop (mouse & touch)
- Live conflict highlights for out-of-order cards
- Move counter, timer, and persistent win/loss stats & streaks (`localStorage`)
- Web Audio synthesized sound effects with mute toggle
- Customizable **Table Themes** (Emerald Casino, Slate Light, Slate Dark, Library Wood, Vibrant Arcade, Forest Nature, Gold Marble) and **Card Designs** (Classic Ivory, Modern Flat, Vintage Cream, Bold Arcade, Botanical Leaf, Gold Marble)
- How-to-Play rules modal and keyboard shortcuts (`Esc`, `N`, `M`, `T`, `?`)

## Development

```bash
npm install
npm run dev
```

To create a production build:

```bash
npm run build
```

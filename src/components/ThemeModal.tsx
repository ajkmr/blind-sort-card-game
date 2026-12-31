import { type BoardTheme, type CardStyle } from '../types/game';

interface BoardOption {
  id: BoardTheme;
  name: string;
  subtitle: string;
  defaultCardStyle: CardStyle;
  swatchClass: string;
}

interface CardOption {
  id: CardStyle;
  name: string;
  subtitle: string;
  previewClass: string;
}

const BOARD_OPTIONS: BoardOption[] = [
  {
    id: 'classic',
    name: 'Emerald Casino',
    subtitle: 'Felt & brass',
    defaultCardStyle: 'classic',
    swatchClass: 'theme-swatch-board-classic',
  },
  {
    id: 'minimal-light',
    name: 'Slate Light',
    subtitle: 'Clean ivory',
    defaultCardStyle: 'modern',
    swatchClass: 'theme-swatch-board-light',
  },
  {
    id: 'minimal-dark',
    name: 'Slate Dark',
    subtitle: 'Modern charcoal',
    defaultCardStyle: 'modern',
    swatchClass: 'theme-swatch-board-dark',
  },
  {
    id: 'library',
    name: 'Library Wood',
    subtitle: 'Warm walnut',
    defaultCardStyle: 'vintage',
    swatchClass: 'theme-swatch-board-library',
  },
  {
    id: 'arcade',
    name: 'Vibrant Arcade',
    subtitle: 'Bold & playful',
    defaultCardStyle: 'arcade',
    swatchClass: 'theme-swatch-board-arcade',
  },
  {
    id: 'nature',
    name: 'Forest Nature',
    subtitle: 'Moss & cedar',
    defaultCardStyle: 'nature',
    swatchClass: 'theme-swatch-board-nature',
  },
  {
    id: 'marble',
    name: 'Gold Marble',
    subtitle: 'Futuristic luxe',
    defaultCardStyle: 'marble',
    swatchClass: 'theme-swatch-board-marble',
  },
];

const CARD_OPTIONS: CardOption[] = [
  {
    id: 'classic',
    name: 'Classic Ivory',
    subtitle: 'Crimson lattice',
    previewClass: 'theme-swatch-card-classic',
  },
  {
    id: 'modern',
    name: 'Modern Flat',
    subtitle: 'Geometric slate',
    previewClass: 'theme-swatch-card-modern',
  },
  {
    id: 'vintage',
    name: 'Vintage Cream',
    subtitle: 'Library green',
    previewClass: 'theme-swatch-card-vintage',
  },
  {
    id: 'arcade',
    name: 'Bold Arcade',
    subtitle: 'Chunky & bright',
    previewClass: 'theme-swatch-card-arcade',
  },
  {
    id: 'nature',
    name: 'Botanical Leaf',
    subtitle: 'Sage & birch',
    previewClass: 'theme-swatch-card-nature',
  },
  {
    id: 'marble',
    name: 'Gold Marble',
    subtitle: 'Gilded alabaster',
    previewClass: 'theme-swatch-card-marble',
  },
];

interface ThemeModalProps {
  boardTheme: BoardTheme;
  cardStyle: CardStyle;
  onChangeBoardTheme: (theme: BoardTheme) => void;
  onChangeCardStyle: (style: CardStyle) => void;
  onClose: () => void;
}

export function ThemeModal({
  boardTheme,
  cardStyle,
  onChangeBoardTheme,
  onChangeCardStyle,
  onClose,
}: ThemeModalProps) {
  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="theme-modal-title"
      onClick={onClose}
    >
      <div className="modal-card theme-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 id="theme-modal-title" className="modal-title">
            Board &amp; Card Design
          </h2>
          <button
            id="btn-close-themes"
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Close design settings"
          >
            ×
          </button>
        </div>

        <section className="theme-section" aria-labelledby="theme-board-heading">
          <h3 id="theme-board-heading" className="theme-section-title">
            Table Theme
          </h3>
          <div className="theme-grid theme-grid-boards">
            {BOARD_OPTIONS.map((opt) => {
              const active = boardTheme === opt.id;
              return (
                <button
                  key={opt.id}
                  id={`btn-board-${opt.id}`}
                  type="button"
                  className={`theme-option ${active ? 'is-active' : ''}`}
                  aria-pressed={active}
                  onClick={() => onChangeBoardTheme(opt.id)}
                >
                  <span className={`theme-swatch-board ${opt.swatchClass}`} aria-hidden="true" />
                  <span className="theme-option-name">{opt.name}</span>
                  <span className="theme-option-sub">{opt.subtitle}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="theme-section" aria-labelledby="theme-card-heading">
          <h3 id="theme-card-heading" className="theme-section-title">
            Card Design
          </h3>
          <div className="theme-grid theme-grid-cards">
            {CARD_OPTIONS.map((opt) => {
              const active = cardStyle === opt.id;
              return (
                <button
                  key={opt.id}
                  id={`btn-card-${opt.id}`}
                  type="button"
                  className={`theme-option ${active ? 'is-active' : ''}`}
                  aria-pressed={active}
                  onClick={() => onChangeCardStyle(opt.id)}
                >
                  <span className={`theme-swatch-cards ${opt.previewClass}`} aria-hidden="true">
                    <span className="mini-card mini-card-back" />
                    <span className="mini-card mini-card-front">A♠</span>
                  </span>
                  <span className="theme-option-name">{opt.name}</span>
                  <span className="theme-option-sub">{opt.subtitle}</span>
                </button>
              );
            })}
          </div>
        </section>

        <div className="modal-footer">
          <button
            id="btn-match-card-style"
            type="button"
            className="btn-ghost"
            onClick={() => {
              const match = BOARD_OPTIONS.find((b) => b.id === boardTheme);
              if (match) onChangeCardStyle(match.defaultCardStyle);
            }}
          >
            Match Cards to Table
          </button>
          <button type="button" className="btn-gold" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

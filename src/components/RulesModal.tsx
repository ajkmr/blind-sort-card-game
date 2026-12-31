import { type AceMode } from '../types/game';

interface RulesModalProps {
  aceMode: AceMode;
  onClose: () => void;
}

export function RulesModal({ aceMode, onClose }: RulesModalProps) {
  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rules-modal-title"
      onClick={onClose}
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 id="rules-modal-title" className="modal-title">
            How to Play
          </h2>
          <button
            id="btn-close-rules"
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Close rules"
          >
            ×
          </button>
        </div>

        <ul className="rules-list">
          <li className="rules-item">
            <span className="rules-num">1</span>
            <div>
              <strong>The Deal:</strong> 12 random cards from a 54-card deck (52 standard cards + 2 Jokers) are dealt face down across 4 rows of 3.
            </div>
          </li>
          <li className="rules-item">
            <span className="rules-num">2</span>
            <div>
              <strong>Reveal &amp; Cross-Row Swap:</strong> Click any face-down card to flip it. That newly revealed card gets <strong>one swap</strong> with any face-down card in <strong>any row</strong>—or click it again / press <strong>Keep Here</strong> to leave it put.
            </div>
          </li>
          <li className="rules-item">
            <span className="rules-num">3</span>
            <div>
              <strong>Same-Row Swaps:</strong> Once kept or swapped, a face-up card is locked to its row, but can swap with <strong>any card in the same row</strong> (face-up or face-down) at any time. Swapped face-down cards stay face down until clicked.
            </div>
          </li>
          <li className="rules-item">
            <span className="rules-num">4</span>
            <div>
              <strong>Wild Jokers &amp; Aces:</strong> Jokers are <strong>wild</strong> and never break ascending order. Use the top bar toggle to play with <strong>Ace Low</strong> (A=1) or <strong>Ace High</strong> (A=14). Currently: <strong>{aceMode === 'high' ? 'Ace High' : 'Ace Low'}</strong>.
            </div>
          </li>
          <li className="rules-item">
            <span className="rules-num">5</span>
            <div>
              <strong>Winning:</strong> Once all 12 cards are face up, reading left-to-right from Row 1 to Row 4 must be in non-decreasing order. Ties are allowed in any order, even across row breaks.
            </div>
          </li>
        </ul>

        <div className="rules-order-demo">
          Example winning board ({aceMode === 'high' ? 'Ace High' : 'Ace Low'}):
          <div className="rules-order-grid" aria-hidden="true">
            <span className="rules-order-cell is-red">2♥</span>
            <span className="rules-order-cell">4♠</span>
            <span className="rules-order-cell is-wild">JKR</span>
            <span className="rules-order-cell">5♣</span>
            <span className="rules-order-cell is-red">5♦</span>
            <span className="rules-order-cell is-red">7♥</span>
            <span className="rules-order-cell">7♠</span>
            <span className="rules-order-cell">9♣</span>
            <span className="rules-order-cell is-red">J♥</span>
            <span className="rules-order-cell">Q♠</span>
            <span className="rules-order-cell is-red">K♦</span>
            <span className="rules-order-cell">{aceMode === 'high' ? 'A♠' : 'K♣'}</span>
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn-gold" onClick={onClose}>
            Got It
          </button>
        </div>
      </div>
    </div>
  );
}

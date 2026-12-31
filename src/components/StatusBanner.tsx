import { getCardShortName, getRow } from '../game/rules';
import { type Card, type GameStatus } from '../types/game';

interface StatusBannerProps {
  status: GameStatus;
  slots: Card[];
  selectedIndex: number | null;
  selectedCanSwapAnyRow: boolean;
  conflictCount: number;
  hintOverride: string | null;
  onKeepSelected: () => void;
}

export function StatusBanner({
  status,
  slots,
  selectedIndex,
  selectedCanSwapAnyRow,
  conflictCount,
  hintOverride,
  onKeepSelected,
}: StatusBannerProps) {
  let toneClass = '';
  let content: React.ReactNode = null;
  let showKeep = false;

  if (hintOverride) {
    toneClass = 'tone-gold';
    content = <span className="status-text">{hintOverride}</span>;
  } else if (status === 'won') {
    toneClass = 'tone-win';
    content = (
      <span className="status-text">
        <strong>Perfect Order!</strong> All 12 cards are arranged from Row 1 to Row 4.
      </span>
    );
  } else if (status === 'lost') {
    toneClass = 'tone-conflict';
    content = (
      <span className="status-text">
        Round complete — <strong>{conflictCount}</strong> card
        {conflictCount === 1 ? '' : 's'} out of ascending order.
      </span>
    );
  } else if (selectedIndex !== null) {
    const card = slots[selectedIndex];
    const rowNum = getRow(selectedIndex) + 1;
    const name = card ? getCardShortName(card) : '';

    if (selectedCanSwapAnyRow) {
      toneClass = 'tone-gold';
      showKeep = true;
      content = (
        <span className="status-text">
          Revealed <strong>{name}</strong> — swap with <strong>any</strong> face-down card, or keep in Row {rowNum}.
        </span>
      );
    } else {
      toneClass = 'tone-gold';
      content = (
        <span className="status-text">
          Selected <strong>{name}</strong> — swap with a face-down card in <strong>Row {rowNum}</strong> only.
        </span>
      );
    }
  } else if (status === 'idle') {
    content = (
      <span className="status-text">
        Click any face-down card to reveal it. Goal: ascending order from <strong>Row 1</strong> to <strong>Row 4</strong>.
      </span>
    );
  } else {
    toneClass = conflictCount > 0 ? 'tone-conflict' : '';
    content = (
      <span className="status-text">
        Click a face-down card to reveal, or click/drag a face-up card within its row.
      </span>
    );
  }

  return (
    <div className="status-banner-wrap">
      <div className={`status-banner ${toneClass}`} aria-live="polite">
        {content}
        {showKeep && (
          <button
            id="btn-keep-here"
            type="button"
            className="status-keep-btn"
            onClick={onKeepSelected}
          >
            Keep Here
          </button>
        )}
        {status === 'playing' && conflictCount > 0 && (
          <span className="status-conflict-count" title="Face-up cards currently out of ascending order">
            {conflictCount} out of order
          </span>
        )}
      </div>
    </div>
  );
}

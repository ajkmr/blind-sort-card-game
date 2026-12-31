import { formatTime } from '../game/rules';
import { type AceMode, type GameStats } from '../types/game';

interface EndGameModalProps {
  won: boolean;
  moves: number;
  elapsedSeconds: number;
  conflictCount: number;
  aceMode: AceMode;
  stats: GameStats;
  onReviewBoard: () => void;
  onPlayAgain: () => void;
}

export function EndGameModal({
  won,
  moves,
  elapsedSeconds,
  conflictCount,
  aceMode,
  stats,
  onReviewBoard,
  onPlayAgain,
}: EndGameModalProps) {
  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="end-modal-title"
      onClick={onReviewBoard}
    >
      <div className="modal-card end-modal" onClick={(e) => e.stopPropagation()}>
        <div className={`end-badge ${won ? 'is-win' : 'is-loss'}`} aria-hidden="true">
          {won ? '♛' : '✕'}
        </div>

        <h2 id="end-modal-title" className={`end-title ${won ? '' : 'is-loss'}`}>
          {won ? 'You Won!' : 'Out of Order'}
        </h2>
        <p className="end-subtitle">
          {won
            ? `Every card landed in clean ascending order (${aceMode === 'high' ? 'Ace High' : 'Ace Low'}).`
            : `${conflictCount} card${conflictCount === 1 ? ' was' : 's were'} out of ascending order. Inspect the red highlights on the table and deal again!`}
        </p>

        <div className="stats-grid">
          <div className="stat-tile">
            <div className="stat-tile-value">{moves}</div>
            <div className="stat-tile-label">Moves</div>
          </div>
          <div className="stat-tile">
            <div className="stat-tile-value">{formatTime(elapsedSeconds)}</div>
            <div className="stat-tile-label">Time</div>
          </div>
          <div className="stat-tile">
            <div className="stat-tile-value">{stats.currentStreak}</div>
            <div className="stat-tile-label">Streak</div>
          </div>
        </div>

        <div className="end-actions">
          <button
            id="btn-review-board"
            type="button"
            className="btn-ghost"
            onClick={onReviewBoard}
          >
            Inspect Board
          </button>
          <button
            id="btn-play-again"
            type="button"
            className="btn-gold"
            onClick={onPlayAgain}
          >
            Deal Again
          </button>
        </div>
      </div>
    </div>
  );
}

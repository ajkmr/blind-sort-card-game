import { formatTime } from '../game/rules';
import { type GameStats } from '../types/game';

interface StatsModalProps {
  stats: GameStats;
  onResetStats: () => void;
  onClose: () => void;
}

export function StatsModal({ stats, onResetStats, onClose }: StatsModalProps) {
  const winRate =
    stats.gamesPlayed > 0
      ? Math.round((stats.wins / stats.gamesPlayed) * 100)
      : 0;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="stats-modal-title"
      onClick={onClose}
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 id="stats-modal-title" className="modal-title">
            Your Statistics
          </h2>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Close statistics"
          >
            ×
          </button>
        </div>

        <div className="stats-grid">
          <div className="stat-tile">
            <div className="stat-tile-value">{stats.gamesPlayed}</div>
            <div className="stat-tile-label">Played</div>
          </div>
          <div className="stat-tile">
            <div className="stat-tile-value">{stats.wins}</div>
            <div className="stat-tile-label">Wins</div>
          </div>
          <div className="stat-tile">
            <div className="stat-tile-value">{winRate}%</div>
            <div className="stat-tile-label">Win Rate</div>
          </div>
          <div className="stat-tile">
            <div className="stat-tile-value">{stats.currentStreak}</div>
            <div className="stat-tile-label">Streak</div>
          </div>
          <div className="stat-tile">
            <div className="stat-tile-value">{stats.bestStreak}</div>
            <div className="stat-tile-label">Best Streak</div>
          </div>
          <div className="stat-tile">
            <div className="stat-tile-value">
              {stats.bestTimeSeconds !== null
                ? formatTime(stats.bestTimeSeconds)
                : '—'}
            </div>
            <div className="stat-tile-label">Best Time</div>
          </div>
        </div>

        <div className="rules-order-demo" style={{ marginTop: 0 }}>
          Fewest Moves to Win:{' '}
          <strong style={{ color: 'var(--gold-bright)' }}>
            {stats.fewestMoves !== null ? stats.fewestMoves : '—'}
          </strong>
        </div>

        <div className="modal-footer" style={{ justifyContent: 'space-between' }}>
          <button
            type="button"
            className="btn-ghost"
            onClick={onResetStats}
            disabled={stats.gamesPlayed === 0}
            style={{ opacity: stats.gamesPlayed === 0 ? 0.45 : 1 }}
          >
            Reset Stats
          </button>
          <button type="button" className="btn-gold" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

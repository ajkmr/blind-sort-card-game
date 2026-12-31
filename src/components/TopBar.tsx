import { formatTime } from '../game/rules';
import { type AceMode, type GameStats, TOTAL_SLOTS } from '../types/game';
import {
  BrandSpadeIcon,
  HelpIcon,
  PaletteIcon,
  RefreshIcon,
  VolumeOffIcon,
  VolumeOnIcon,
} from './SuitIcons';

interface TopBarProps {
  moves: number;
  elapsedSeconds: number;
  revealedCount: number;
  stats: GameStats;
  aceMode: AceMode;
  muted: boolean;
  onChangeAceMode: (mode: AceMode) => void;
  onToggleMute: () => void;
  onOpenThemes: () => void;
  onOpenRules: () => void;
  onOpenStats: () => void;
  onNewGame: () => void;
}

export function TopBar({
  moves,
  elapsedSeconds,
  revealedCount,
  stats,
  aceMode,
  muted,
  onChangeAceMode,
  onToggleMute,
  onOpenThemes,
  onOpenRules,
  onOpenStats,
  onNewGame,
}: TopBarProps) {
  return (
    <header className="top-bar">
      <div className="brand-group">
        <div className="brand-emblem" aria-hidden="true">
          <BrandSpadeIcon />
        </div>
        <div>
          <h1 className="brand-title">Blind Sort</h1>
          <span className="brand-subtitle">Four Rows · One Deck</span>
        </div>
      </div>

      <div className="metrics-bar" role="status" aria-label="Game stats">
        <div className="metric-chip" title="Swaps performed">
          <span className="metric-label">Moves</span>
          <span className="metric-value" id="metric-moves">{moves}</span>
        </div>
        <div className="metric-chip" title="Cards revealed">
          <span className="metric-label">Open</span>
          <span className="metric-value" id="metric-revealed">
            {revealedCount}/{TOTAL_SLOTS}
          </span>
        </div>
        <div className="metric-chip" title="Elapsed time">
          <span className="metric-label">Time</span>
          <span className="metric-value" id="metric-time">
            {formatTime(elapsedSeconds)}
          </span>
        </div>
        <button
          id="btn-stats"
          type="button"
          className="metric-chip metric-chip-btn"
          onClick={onOpenStats}
          title="View win/loss statistics"
          aria-label={`Current streak ${stats.currentStreak}. Click to view stats`}
        >
          <span className="metric-label">Streak</span>
          <span className="metric-value metric-streak">{stats.currentStreak}</span>
        </button>
      </div>

      <div className="controls-group">
        <div className="ace-toggle" role="group" aria-label="Ace ranking">
          <button
            id="btn-ace-low"
            type="button"
            className={`ace-toggle-btn ${aceMode === 'low' ? 'active' : ''}`}
            onClick={() => onChangeAceMode('low')}
            aria-pressed={aceMode === 'low'}
            title="Ace = 1 (lowest)"
          >
            A Low
          </button>
          <button
            id="btn-ace-high"
            type="button"
            className={`ace-toggle-btn ${aceMode === 'high' ? 'active' : ''}`}
            onClick={() => onChangeAceMode('high')}
            aria-pressed={aceMode === 'high'}
            title="Ace = 14 (highest)"
          >
            A High
          </button>
        </div>

        <button
          id="btn-themes"
          type="button"
          className="btn-icon"
          onClick={onOpenThemes}
          aria-label="Customize board and card design"
          title="Board & Card Design (T)"
        >
          <PaletteIcon />
        </button>

        <button
          id="btn-mute"
          type="button"
          className="btn-icon"
          onClick={onToggleMute}
          aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
          title={muted ? 'Unmute sound (M)' : 'Mute sound (M)'}
        >
          {muted ? <VolumeOffIcon /> : <VolumeOnIcon />}
        </button>

        <button
          id="btn-rules"
          type="button"
          className="btn-icon"
          onClick={onOpenRules}
          aria-label="How to play"
          title="How to play (?)"
        >
          <HelpIcon />
        </button>

        <button
          id="btn-new-game"
          type="button"
          className="btn-gold"
          onClick={onNewGame}
          title="Deal a fresh hand (N)"
        >
          <RefreshIcon />
          <span>New Deal</span>
        </button>
      </div>
    </header>
  );
}

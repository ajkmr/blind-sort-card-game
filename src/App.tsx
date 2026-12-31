import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { EndGameModal } from './components/EndGameModal';
import { GameBoard } from './components/GameBoard';
import { RulesModal } from './components/RulesModal';
import { StatsModal } from './components/StatsModal';
import { StatusBanner } from './components/StatusBanner';
import { ThemeModal } from './components/ThemeModal';
import { TopBar } from './components/TopBar';
import { soundEngine } from './game/audio';
import { dealBoard } from './game/deck';
import {
  countFaceUp,
  getConflictIndices,
  isBoardComplete,
  isBoardSorted,
  isValidSwapTarget,
} from './game/rules';
import {
  DEFAULT_STATS,
  loadPreferences,
  loadStats,
  recordGameOutcome,
  savePreferences,
  saveStats,
} from './game/storage';
import {
  type AceMode,
  type BoardTheme,
  type Card,
  type CardStyle,
  type GameStats,
  type GameStatus,
} from './types/game';

export default function App() {
  const initialPrefs = useMemo(() => loadPreferences(), []);
  const [slots, setSlots] = useState<Card[]>(() => dealBoard());
  const [status, setStatus] = useState<GameStatus>('idle');
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [selectedCanSwapAnyRow, setSelectedCanSwapAnyRow] = useState(false);
  const [moves, setMoves] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [aceMode, setAceMode] = useState<AceMode>(initialPrefs.aceMode);
  const [roundAceMode, setRoundAceMode] = useState<AceMode>(initialPrefs.aceMode);
  const [muted, setMuted] = useState(initialPrefs.muted);
  const [boardTheme, setBoardTheme] = useState<BoardTheme>(initialPrefs.boardTheme);
  const [cardStyle, setCardStyle] = useState<CardStyle>(initialPrefs.cardStyle);
  const [stats, setStats] = useState<GameStats>(() => loadStats());

  const [dealKey, setDealKey] = useState(1);
  const [swapNonce, setSwapNonce] = useState(0);
  const [showDealAnim, setShowDealAnim] = useState(true);
  const [shakingIndex, setShakingIndex] = useState<number | null>(null);
  const [hintOverride, setHintOverride] = useState<string | null>(null);

  const [showThemes, setShowThemes] = useState(false);
  const [showRules, setShowRules] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [showEndModal, setShowEndModal] = useState(false);

  const hintTimerRef = useRef<number | null>(null);
  const shakeTimerRef = useRef<number | null>(null);
  const endModalTimerRef = useRef<number | null>(null);
  const dealAnimTimerRef = useRef<number | null>(null);

  // Sync mute state with Web Audio engine
  useEffect(() => {
    soundEngine.setMuted(muted);
  }, [muted]);

  // Apply board & card theme attributes to the root element
  useEffect(() => {
    document.documentElement.dataset.boardTheme = boardTheme;
    document.documentElement.dataset.cardStyle = cardStyle;
  }, [boardTheme, cardStyle]);

  // Clear deal entrance animation flag shortly after mount/redeal so swaps don't replay it
  useEffect(() => {
    if (!showDealAnim) return;
    if (dealAnimTimerRef.current) window.clearTimeout(dealAnimTimerRef.current);
    dealAnimTimerRef.current = window.setTimeout(() => {
      setShowDealAnim(false);
    }, 850);
    return () => {
      if (dealAnimTimerRef.current) window.clearTimeout(dealAnimTimerRef.current);
    };
  }, [dealKey, showDealAnim]);

  // Cleanup pending timers on unmount
  useEffect(() => {
    return () => {
      if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
      if (endModalTimerRef.current) window.clearTimeout(endModalTimerRef.current);
    };
  }, []);

  // Live timer while playing
  useEffect(() => {
    if (status !== 'playing') return;
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [status]);

  // Active ranking mode: live toggle during play, locked snapshot for completed round
  const activeAceMode = status === 'won' || status === 'lost' ? roundAceMode : aceMode;

  const conflictIndices = useMemo(
    () => getConflictIndices(slots, activeAceMode),
    [slots, activeAceMode],
  );
  const revealedCount = useMemo(() => countFaceUp(slots), [slots]);

  const showTransientHint = useCallback((message: string, shakeIdx?: number) => {
    setHintOverride(message);
    soundEngine.playInvalid();
    if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);
    hintTimerRef.current = window.setTimeout(() => {
      setHintOverride(null);
    }, 2400);

    if (typeof shakeIdx === 'number') {
      setShakingIndex(shakeIdx);
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
      shakeTimerRef.current = window.setTimeout(() => {
        setShakingIndex(null);
      }, 360);
    }
  }, []);

  const startNewGame = useCallback(() => {
    if (endModalTimerRef.current) window.clearTimeout(endModalTimerRef.current);
    if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);
    setSlots(dealBoard());
    setStatus('idle');
    setSelectedIndex(null);
    setSelectedCanSwapAnyRow(false);
    setMoves(0);
    setElapsedSeconds(0);
    setRoundAceMode(aceMode);
    setHintOverride(null);
    setShowEndModal(false);
    setSwapNonce(0);
    setShowDealAnim(true);
    setDealKey((k) => k + 1);
    soundEngine.playDeal();
  }, [aceMode]);

  const executeSwap = useCallback(
    (fromIndex: number, toIndex: number) => {
      setShowDealAnim(false);
      setSlots((prev) => {
        const next = prev.slice();
        const tmp = next[fromIndex];
        next[fromIndex] = next[toIndex];
        next[toIndex] = tmp;
        return next;
      });
      setMoves((m) => m + 1);
      setSwapNonce((n) => n + 1);
      setSelectedIndex(null);
      setSelectedCanSwapAnyRow(false);
      setHintOverride(null);
      soundEngine.playSwap();
    },
    [],
  );

  const handleRevealCard = useCallback(
    (index: number) => {
      setShowDealAnim(false);
      const nextSlots = slots.map((c, idx) =>
        idx === index ? { ...c, faceUp: true } : c,
      );
      setSlots(nextSlots);
      setHintOverride(null);
      soundEngine.playFlip();

      if (status === 'idle') {
        setStatus('playing');
        setRoundAceMode(aceMode);
      }

      if (isBoardComplete(nextSlots)) {
        const won = isBoardSorted(nextSlots, aceMode);
        setRoundAceMode(aceMode);
        setStatus(won ? 'won' : 'lost');
        setSelectedIndex(null);
        setSelectedCanSwapAnyRow(false);

        setStats((prev) =>
          recordGameOutcome(prev, won, elapsedSeconds, moves),
        );

        if (endModalTimerRef.current) window.clearTimeout(endModalTimerRef.current);
        endModalTimerRef.current = window.setTimeout(() => {
          if (won) soundEngine.playWin();
          else soundEngine.playLose();
          setShowEndModal(true);
        }, 620);
      } else {
        setSelectedIndex(index);
        setSelectedCanSwapAnyRow(true);
      }
    },
    [aceMode, elapsedSeconds, moves, slots, status],
  );

  const handleCardClick = useCallback(
    (index: number) => {
      if (status === 'won' || status === 'lost') return;
      const clickedCard = slots[index];
      if (!clickedCard) return;

      // Case 1: Clicked a face-down card
      if (!clickedCard.faceUp) {
        if (
          selectedIndex !== null &&
          isValidSwapTarget(slots, selectedIndex, selectedCanSwapAnyRow, index)
        ) {
          executeSwap(selectedIndex, index);
          return;
        }
        // Otherwise reveal this face-down card (auto-clears any row-locked selection)
        handleRevealCard(index);
        return;
      }

      // Case 2: Clicked the currently selected face-up card -> keep/deselect
      if (selectedIndex === index) {
        setSelectedIndex(null);
        setSelectedCanSwapAnyRow(false);
        soundEngine.playSelect();
        return;
      }

      // Case 3: Clicked a different face-up card -> swap if in same row, else select it
      if (
        selectedIndex !== null &&
        isValidSwapTarget(slots, selectedIndex, selectedCanSwapAnyRow, index)
      ) {
        executeSwap(selectedIndex, index);
        return;
      }

      setSelectedIndex(index);
      setSelectedCanSwapAnyRow(false);
      setHintOverride(null);
      soundEngine.playSelect();
    },
    [
      executeSwap,
      handleRevealCard,
      selectedCanSwapAnyRow,
      selectedIndex,
      slots,
      status,
    ],
  );

  const handleKeepSelected = useCallback(() => {
    setSelectedIndex(null);
    setSelectedCanSwapAnyRow(false);
    soundEngine.playSelect();
  }, []);

  const handleChangeAceMode = useCallback(
    (mode: AceMode) => {
      if (mode === aceMode) return;
      setAceMode(mode);
      if (status === 'idle' || status === 'playing') {
        setRoundAceMode(mode);
      } else {
        setHintOverride(
          `Switched to Ace ${mode === 'high' ? 'High' : 'Low'} for the next deal.`,
        );
        if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);
        hintTimerRef.current = window.setTimeout(() => {
          setHintOverride(null);
        }, 2600);
      }
      savePreferences({ aceMode: mode, muted, boardTheme, cardStyle });
      soundEngine.playSelect();
    },
    [aceMode, boardTheme, cardStyle, muted, status],
  );

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      savePreferences({ aceMode, muted: next, boardTheme, cardStyle });
      return next;
    });
  }, [aceMode, boardTheme, cardStyle]);

  const handleChangeBoardTheme = useCallback(
    (nextTheme: BoardTheme) => {
      if (nextTheme === boardTheme) return;
      setBoardTheme(nextTheme);
      savePreferences({ aceMode, muted, boardTheme: nextTheme, cardStyle });
      soundEngine.playSelect();
    },
    [aceMode, boardTheme, cardStyle, muted],
  );

  const handleChangeCardStyle = useCallback(
    (nextStyle: CardStyle) => {
      if (nextStyle === cardStyle) return;
      setCardStyle(nextStyle);
      savePreferences({ aceMode, muted, boardTheme, cardStyle: nextStyle });
      soundEngine.playSelect();
    },
    [aceMode, boardTheme, cardStyle, muted],
  );

  const handleResetStats = useCallback(() => {
    const fresh = { ...DEFAULT_STATS };
    setStats(fresh);
    saveStats(fresh);
    soundEngine.playSelect();
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.key === 'Escape') {
        if (showThemes) setShowThemes(false);
        else if (showRules) setShowRules(false);
        else if (showStats) setShowStats(false);
        else if (showEndModal) setShowEndModal(false);
        else if (selectedIndex !== null) handleKeepSelected();
      } else if (e.key === 'n' || e.key === 'N') {
        if (!showThemes && !showRules && !showStats) startNewGame();
      } else if (e.key === 'm' || e.key === 'M') {
        handleToggleMute();
      } else if (e.key === 't' || e.key === 'T') {
        setShowThemes((v) => !v);
      } else if (e.key === '?') {
        setShowRules((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    handleKeepSelected,
    handleToggleMute,
    selectedIndex,
    showEndModal,
    showRules,
    showStats,
    showThemes,
    startNewGame,
  ]);

  return (
    <div className="app-shell">
      <div className="felt-table">
        <div className="felt-inner">
          <TopBar
            moves={moves}
            elapsedSeconds={elapsedSeconds}
            revealedCount={revealedCount}
            stats={stats}
            aceMode={aceMode}
            muted={muted}
            onChangeAceMode={handleChangeAceMode}
            onToggleMute={handleToggleMute}
            onOpenThemes={() => setShowThemes(true)}
            onOpenRules={() => setShowRules(true)}
            onOpenStats={() => setShowStats(true)}
            onNewGame={startNewGame}
          />

          <StatusBanner
            status={status}
            slots={slots}
            selectedIndex={selectedIndex}
            selectedCanSwapAnyRow={selectedCanSwapAnyRow}
            conflictCount={conflictIndices.size}
            hintOverride={hintOverride}
            onKeepSelected={handleKeepSelected}
          />

          <GameBoard
            slots={slots}
            status={status}
            selectedIndex={selectedIndex}
            selectedCanSwapAnyRow={selectedCanSwapAnyRow}
            conflictIndices={conflictIndices}
            shakingIndex={shakingIndex}
            dealKey={dealKey}
            swapNonce={swapNonce}
            showDealAnim={showDealAnim}
            onCardClick={handleCardClick}
            onDragSwap={executeSwap}
            onInvalidAttempt={showTransientHint}
          />

          <footer className="table-footer" aria-label="Board legend">
            <span className="legend-item">
              <span className="legend-dot legend-dot-gold" />
              New card: swap anywhere once
            </span>
            <span className="legend-item">
              <span className="legend-dot legend-dot-row" />
              Open card: swap in same row
            </span>
            <span className="legend-item">
              <span className="legend-dot legend-dot-red" />
              Out of order
            </span>
            <span className="legend-item">
              54-card deck · 2 wild Jokers
            </span>
          </footer>
        </div>
      </div>

      {showThemes && (
        <ThemeModal
          boardTheme={boardTheme}
          cardStyle={cardStyle}
          onChangeBoardTheme={handleChangeBoardTheme}
          onChangeCardStyle={handleChangeCardStyle}
          onClose={() => setShowThemes(false)}
        />
      )}

      {showRules && (
        <RulesModal aceMode={aceMode} onClose={() => setShowRules(false)} />
      )}

      {showStats && (
        <StatsModal
          stats={stats}
          onResetStats={handleResetStats}
          onClose={() => setShowStats(false)}
        />
      )}

      {showEndModal && (status === 'won' || status === 'lost') && (
        <EndGameModal
          won={status === 'won'}
          moves={moves}
          elapsedSeconds={elapsedSeconds}
          conflictCount={conflictIndices.size}
          aceMode={roundAceMode}
          stats={stats}
          onReviewBoard={() => setShowEndModal(false)}
          onPlayAgain={startNewGame}
        />
      )}
    </div>
  );
}

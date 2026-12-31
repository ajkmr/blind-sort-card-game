import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { getRow, getValidSwapTargets, hasAnyFaceDownInRow } from '../game/rules';
import { type Card, GRID_COLS, GRID_ROWS, type GameStatus } from '../types/game';
import { PlayingCard } from './PlayingCard';

interface GameBoardProps {
  slots: Card[];
  status: GameStatus;
  selectedIndex: number | null;
  selectedCanSwapAnyRow: boolean;
  conflictIndices: Set<number>;
  shakingIndex: number | null;
  dealKey: number;
  swapNonce: number;
  showDealAnim: boolean;
  onCardClick: (index: number) => void;
  onDragSwap: (fromIndex: number, toIndex: number) => void;
  onInvalidAttempt: (message: string, shakeIndex: number) => void;
}

interface DragState {
  fromIndex: number;
  startX: number;
  startY: number;
  dx: number;
  dy: number;
  active: boolean;
  hoverIndex: number | null;
  canSwapAnyRow: boolean;
}

const DRAG_THRESHOLD_PX = 8;

const ROW_RANGES = ['1–3', '4–6', '7–9', '10–12'];

export function GameBoard({
  slots,
  status,
  selectedIndex,
  selectedCanSwapAnyRow,
  conflictIndices,
  shakingIndex,
  dealKey,
  swapNonce,
  showDealAnim,
  onCardClick,
  onDragSwap,
  onInvalidAttempt,
}: GameBoardProps) {
  const cardNodesRef = useRef<Map<string, HTMLDivElement>>(new Map());
  const slotNodesRef = useRef<Map<number, HTMLDivElement>>(new Map());
  const prevRectsRef = useRef<Map<string, DOMRect>>(new Map());
  const suppressClickRef = useRef(false);
  const dragRef = useRef<DragState | null>(null);
  const [dragState, setDragState] = useState<DragState | null>(null);

  const registerNode = useCallback((cardId: string, node: HTMLDivElement | null) => {
    if (node) {
      cardNodesRef.current.set(cardId, node);
    } else {
      cardNodesRef.current.delete(cardId);
    }
  }, []);

  const captureRects = useCallback(() => {
    const rects = new Map<string, DOMRect>();
    cardNodesRef.current.forEach((node, id) => {
      rects.set(id, node.getBoundingClientRect());
    });
    prevRectsRef.current = rects;
  }, []);

  // FLIP animation whenever slots reorder (swapNonce increments)
  useLayoutEffect(() => {
    if (swapNonce === 0) return;
    const prevRects = prevRectsRef.current;
    if (prevRects.size === 0) return;

    const movingNodes: HTMLDivElement[] = [];

    cardNodesRef.current.forEach((node, id) => {
      const oldRect = prevRects.get(id);
      if (!oldRect) return;
      const newRect = node.getBoundingClientRect();
      const dx = oldRect.left - newRect.left;
      const dy = oldRect.top - newRect.top;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;

      node.classList.add('is-swapping');
      node.style.transition = 'none';
      node.style.transform = `translate(${dx}px, ${dy}px)`;
      movingNodes.push(node);
    });

    if (movingNodes.length === 0) return;

    // Force reflow so starting transform commits before animating to 0
    void document.body.offsetHeight;

    requestAnimationFrame(() => {
      movingNodes.forEach((node) => {
        node.style.transition = 'transform 0.36s cubic-bezier(0.22, 1, 0.36, 1)';
        node.style.transform = 'translate(0px, 0px)';
      });
    });

    const cleanupTimer = window.setTimeout(() => {
      movingNodes.forEach((node) => {
        node.classList.remove('is-swapping');
        node.style.transition = '';
        node.style.transform = '';
      });
    }, 390);

    return () => window.clearTimeout(cleanupTimer);
  }, [swapNonce, slots]);

  const hitTestSlot = useCallback((clientX: number, clientY: number): number | null => {
    for (const [idx, slotEl] of slotNodesRef.current.entries()) {
      const rect = slotEl.getBoundingClientRect();
      if (
        clientX >= rect.left - 4 &&
        clientX <= rect.right + 4 &&
        clientY >= rect.top - 4 &&
        clientY <= rect.bottom + 4
      ) {
        return idx;
      }
    }
    return null;
  }, []);

  const handleCardPointerDown = useCallback(
    (index: number, e: ReactPointerEvent<HTMLButtonElement>) => {
      if (status === 'won' || status === 'lost') return;
      if (e.button !== 0 && e.pointerType === 'mouse') return;

      const card = slots[index];
      if (!card || !card.faceUp) return;

      const canAny = index === selectedIndex && selectedCanSwapAnyRow;
      const targets = getValidSwapTargets(slots, index, canAny);
      if (targets.size === 0) return;

      const initial: DragState = {
        fromIndex: index,
        startX: e.clientX,
        startY: e.clientY,
        dx: 0,
        dy: 0,
        active: false,
        hoverIndex: null,
        canSwapAnyRow: canAny,
      };
      dragRef.current = initial;

      const handlePointerMove = (moveEvent: PointerEvent) => {
        const curr = dragRef.current;
        if (!curr) return;
        const dx = moveEvent.clientX - curr.startX;
        const dy = moveEvent.clientY - curr.startY;
        const dist = Math.hypot(dx, dy);

        if (!curr.active && dist < DRAG_THRESHOLD_PX) return;

        const hoverIdx = hitTestSlot(moveEvent.clientX, moveEvent.clientY);
        const next: DragState = {
          ...curr,
          dx,
          dy,
          active: true,
          hoverIndex: hoverIdx,
        };
        dragRef.current = next;
        setDragState(next);
      };

      const handlePointerUp = () => {
        window.removeEventListener('pointermove', handlePointerMove);
        window.removeEventListener('pointerup', handlePointerUp);
        window.removeEventListener('pointercancel', handlePointerUp);

        const finished = dragRef.current;
        dragRef.current = null;
        setDragState(null);

        if (!finished || !finished.active) return;

        // Prevent the browser click event from double-triggering after drag release
        suppressClickRef.current = true;
        window.setTimeout(() => {
          suppressClickRef.current = false;
        }, 60);

        const dropIdx = finished.hoverIndex;
        if (dropIdx === null || dropIdx === finished.fromIndex) return;

        const targetCard = slots[dropIdx];
        if (!targetCard) return;

        if (targetCard.faceUp) {
          onInvalidAttempt('Face-up cards can only swap with face-down cards.', finished.fromIndex);
          return;
        }

        const validTargets = getValidSwapTargets(
          slots,
          finished.fromIndex,
          finished.canSwapAnyRow,
        );
        if (!validTargets.has(dropIdx)) {
          const rowNum = getRow(finished.fromIndex) + 1;
          onInvalidAttempt(
            `Locked to Row ${rowNum} — can only swap with face-down cards in Row ${rowNum}.`,
            finished.fromIndex,
          );
          return;
        }

        captureRects();
        onDragSwap(finished.fromIndex, dropIdx);
      };

      window.addEventListener('pointermove', handlePointerMove);
      window.addEventListener('pointerup', handlePointerUp);
      window.addEventListener('pointercancel', handlePointerUp);
    },
    [captureRects, hitTestSlot, onDragSwap, onInvalidAttempt, selectedCanSwapAnyRow, selectedIndex, slots, status],
  );

  const handleCardClickWrapped = useCallback(
    (index: number) => {
      if (suppressClickRef.current) return;
      // Snapshot current rects right before any possible click-swap
      if (selectedIndex !== null && !slots[index]?.faceUp) {
        captureRects();
      }
      onCardClick(index);
    },
    [captureRects, onCardClick, selectedIndex, slots],
  );

  // Determine which source card's valid targets to highlight
  const activeSourceIndex =
    dragState && dragState.active ? dragState.fromIndex : selectedIndex;
  const activeSourceCanAny =
    dragState && dragState.active
      ? dragState.canSwapAnyRow
      : selectedCanSwapAnyRow;

  const validTargets =
    activeSourceIndex !== null && (status === 'idle' || status === 'playing')
      ? getValidSwapTargets(slots, activeSourceIndex, activeSourceCanAny)
      : new Set<number>();

  const activeRow =
    activeSourceIndex !== null && !activeSourceCanAny
      ? getRow(activeSourceIndex)
      : null;

  return (
    <main className="board-stage" aria-label="Blind Sort card table">
      <div className="board-grid-rows">
        {Array.from({ length: GRID_ROWS }, (_, rowIdx) => {
          const isRowHighlighted = activeRow === rowIdx;
          return (
            <div
              key={rowIdx}
              className={`board-row ${isRowHighlighted ? 'is-active-row' : ''}`}
            >
              <div className="row-label" aria-hidden="true">
                <span className="row-label-text">Row</span>
                <span className="row-label-num">{rowIdx + 1}</span>
              </div>

              <div className="row-cards">
                {Array.from({ length: GRID_COLS }, (_, colIdx) => {
                  const slotIndex = rowIdx * GRID_COLS + colIdx;
                  const card = slots[slotIndex];
                  if (!card) return null;

                  const isTarget = validTargets.has(slotIndex);
                  const isDropHover =
                    Boolean(dragState?.active) &&
                    dragState?.hoverIndex === slotIndex &&
                    isTarget;
                  const isDragging =
                    Boolean(dragState?.active) &&
                    dragState?.fromIndex === slotIndex;
                  const isSelected =
                    (status === 'idle' || status === 'playing') &&
                    selectedIndex === slotIndex &&
                    !dragState?.active;
                  const canDragThis =
                    (status === 'idle' || status === 'playing') &&
                    card.faceUp &&
                    ((slotIndex === selectedIndex && selectedCanSwapAnyRow)
                      ? slots.some((c) => !c.faceUp)
                      : hasAnyFaceDownInRow(slots, rowIdx));

                  const dragStyle: CSSProperties | undefined = isDragging && dragState
                    ? {
                        transform: `translate(${dragState.dx}px, ${dragState.dy}px)`,
                      }
                    : undefined;

                  return (
                    <div
                      key={slotIndex}
                      ref={(el) => {
                        if (el) slotNodesRef.current.set(slotIndex, el);
                        else slotNodesRef.current.delete(slotIndex);
                      }}
                      className={`card-slot ${isTarget ? 'is-valid-target' : ''} ${
                        isDropHover ? 'is-drop-hover' : ''
                      }`}
                    >
                      <span className="card-slot-index" aria-hidden="true">
                        {slotIndex + 1}
                      </span>
                      <PlayingCard
                        key={`${dealKey}-${card.id}`}
                        card={card}
                        index={slotIndex}
                        isSelected={isSelected}
                        isAnyRowPrivilege={isSelected && selectedCanSwapAnyRow}
                        isValidTarget={isTarget}
                        isConflict={conflictIndices.has(slotIndex)}
                        isWinGlow={status === 'won'}
                        isShaking={shakingIndex === slotIndex}
                        isDraggable={canDragThis}
                        isDragging={isDragging}
                        dealDelayMs={showDealAnim ? slotIndex * 32 : -1}
                        dealKey={dealKey}
                        dragStyle={dragStyle}
                        registerNode={registerNode}
                        onCardClick={handleCardClickWrapped}
                        onCardPointerDown={handleCardPointerDown}
                      />
                    </div>
                  );
                })}
              </div>

              <div className="row-spacer" aria-hidden="true">
                <span className="row-spacer-range">{ROW_RANGES[rowIdx]}</span>
              </div>
            </div>
          );
        })}
      </div>
    </main>
  );
}

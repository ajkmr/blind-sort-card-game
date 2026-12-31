import type { CSSProperties, PointerEvent as ReactPointerEvent } from 'react';
import { getCardShortName, getRankLabel, getRow, isRedCard } from '../game/rules';
import { type Card, type StandardSuit } from '../types/game';
import { CardBackOrnament, CourtCrownIcon, JokerEmblem, SuitIcon } from './SuitIcons';

type PipCoord = { x: number; y: number; flip?: boolean };

/** Classic playing card center pip coordinates (percentages inside .pip-grid). */
const PIP_LAYOUTS: Record<number, PipCoord[]> = {
  2: [
    { x: 50, y: 18 },
    { x: 50, y: 82, flip: true },
  ],
  3: [
    { x: 50, y: 16 },
    { x: 50, y: 50 },
    { x: 50, y: 84, flip: true },
  ],
  4: [
    { x: 24, y: 18 },
    { x: 76, y: 18 },
    { x: 24, y: 82, flip: true },
    { x: 76, y: 82, flip: true },
  ],
  5: [
    { x: 24, y: 18 },
    { x: 76, y: 18 },
    { x: 50, y: 50 },
    { x: 24, y: 82, flip: true },
    { x: 76, y: 82, flip: true },
  ],
  6: [
    { x: 24, y: 18 },
    { x: 76, y: 18 },
    { x: 24, y: 50 },
    { x: 76, y: 50 },
    { x: 24, y: 82, flip: true },
    { x: 76, y: 82, flip: true },
  ],
  7: [
    { x: 24, y: 18 },
    { x: 76, y: 18 },
    { x: 50, y: 34 },
    { x: 24, y: 50 },
    { x: 76, y: 50 },
    { x: 24, y: 82, flip: true },
    { x: 76, y: 82, flip: true },
  ],
  8: [
    { x: 24, y: 17 },
    { x: 76, y: 17 },
    { x: 50, y: 33 },
    { x: 24, y: 50 },
    { x: 76, y: 50 },
    { x: 50, y: 67, flip: true },
    { x: 24, y: 83, flip: true },
    { x: 76, y: 83, flip: true },
  ],
  9: [
    { x: 24, y: 14 },
    { x: 76, y: 14 },
    { x: 24, y: 38 },
    { x: 76, y: 38 },
    { x: 50, y: 50 },
    { x: 24, y: 62, flip: true },
    { x: 76, y: 62, flip: true },
    { x: 24, y: 86, flip: true },
    { x: 76, y: 86, flip: true },
  ],
  10: [
    { x: 24, y: 14 },
    { x: 76, y: 14 },
    { x: 50, y: 27 },
    { x: 24, y: 39 },
    { x: 76, y: 39 },
    { x: 24, y: 61, flip: true },
    { x: 76, y: 61, flip: true },
    { x: 50, y: 73, flip: true },
    { x: 24, y: 86, flip: true },
    { x: 76, y: 86, flip: true },
  ],
};

interface PlayingCardProps {
  card: Card;
  index: number;
  isSelected: boolean;
  isAnyRowPrivilege: boolean;
  isValidTarget: boolean;
  isConflict: boolean;
  isWinGlow: boolean;
  isShaking: boolean;
  isDraggable: boolean;
  isDragging: boolean;
  dealDelayMs: number;
  dealKey: number;
  dragStyle?: CSSProperties;
  registerNode: (cardId: string, node: HTMLDivElement | null) => void;
  onCardClick: (index: number) => void;
  onCardPointerDown: (index: number, e: ReactPointerEvent<HTMLButtonElement>) => void;
}

export function PlayingCard({
  card,
  index,
  isSelected,
  isAnyRowPrivilege,
  isValidTarget,
  isConflict,
  isWinGlow,
  isShaking,
  isDraggable,
  isDragging,
  dealDelayMs,
  dealKey,
  dragStyle,
  registerNode,
  onCardClick,
  onCardPointerDown,
}: PlayingCardProps) {
  const red = isRedCard(card);
  const rankLabel = getRankLabel(card);
  const isJoker = card.suit === 'joker';
  const rowNum = getRow(index) + 1;

  const frontClasses = [
    'card-face',
    'card-front',
    red ? 'is-red' : '',
    isSelected && isAnyRowPrivilege ? 'is-selected-any' : '',
    isSelected && !isAnyRowPrivilege ? 'is-selected-row' : '',
    isConflict ? 'is-conflict' : '',
    isWinGlow ? 'is-win-glow' : '',
    isDragging ? 'is-dragging-ghost' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const btnClasses = [
    'card-btn',
    card.faceUp ? 'is-face-up' : 'is-face-down',
    isSelected ? 'is-selected' : '',
    isValidTarget ? 'is-valid-target' : '',
    isDraggable ? 'is-draggable' : '',
    isDragging ? 'is-dragging-source' : '',
    isShaking ? 'is-shake' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const motionClasses = [
    'card-motion-wrapper',
    isDragging ? 'is-dragging' : '',
    dealDelayMs >= 0 ? 'deal-in' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const ariaLabel = card.faceUp
    ? `Row ${rowNum}, ${getCardShortName(card)}${isConflict ? ', out of order' : ''}${
        isSelected && isAnyRowPrivilege
          ? ', newly revealed, swap with any face-down card or keep here'
          : isSelected
            ? `, selected, swap within row ${rowNum}`
            : ''
      }`
    : `Row ${rowNum}, face-down card${isValidTarget ? ', swap target' : ', click to reveal'}`;

  let badgeText: string | null = null;
  let badgeClass = '';
  if (card.faceUp) {
    if (isSelected && isAnyRowPrivilege) {
      badgeText = 'Any Row';
      badgeClass = 'card-badge card-badge-any';
    } else if (isSelected) {
      badgeText = `Row ${rowNum}`;
      badgeClass = 'card-badge card-badge-row';
    } else if (isConflict) {
      badgeText = 'Order';
      badgeClass = 'card-badge card-badge-conflict';
    } else if (isJoker && !isWinGlow) {
      badgeText = 'Wild';
      badgeClass = 'card-badge card-badge-wild';
    }
  }

  return (
    <div
      ref={(el) => registerNode(card.id, el)}
      className={motionClasses}
      style={{
        ...(dealDelayMs >= 0 ? { animationDelay: `${dealDelayMs}ms` } : undefined),
        ...dragStyle,
      }}
      data-deal-key={dealKey}
    >
      {badgeText && <span className={badgeClass}>{badgeText}</span>}
      <button
        id={`card-slot-${index}`}
        type="button"
        className={btnClasses}
        aria-label={ariaLabel}
        onClick={() => onCardClick(index)}
        onPointerDown={(e) => onCardPointerDown(index, e)}
      >
        <div className="card-inner">
          {/* Ornate Casino Back */}
          <div className="card-face card-back">
            <div className="card-back-inner">
              <div className="card-back-medallion">
                <CardBackOrnament />
              </div>
            </div>
          </div>

          {/* Crisp Ivory Front */}
          <div className={frontClasses} aria-hidden={!card.faceUp}>
            {card.faceUp && (
              <>
                {/* Top-left corner index */}
                <div className="card-corner card-corner-tl">
                  <span className={`card-rank-text ${isJoker ? 'is-joker-label' : ''}`}>
                    {rankLabel}
                  </span>
                  {!isJoker && (
                    <SuitIcon
                      suit={card.suit as StandardSuit}
                      className="card-corner-pip"
                    />
                  )}
                </div>

                {/* Center art */}
                <div className="card-center">
                  {isJoker ? (
                    <div className="joker-frame">
                      <JokerEmblem className="joker-icon" />
                      <span className="joker-wild-tag">Wild</span>
                    </div>
                  ) : card.rank === 1 ? (
                    <SuitIcon
                      suit={card.suit as StandardSuit}
                      className="card-ace-pip"
                    />
                  ) : typeof card.rank === 'number' && card.rank >= 11 ? (
                    <div className="court-frame">
                      <CourtCrownIcon rank={card.rank} className="court-crown" />
                      <span className="court-letter">{rankLabel}</span>
                      <SuitIcon
                        suit={card.suit as StandardSuit}
                        className="court-suit"
                      />
                    </div>
                  ) : typeof card.rank === 'number' && PIP_LAYOUTS[card.rank] ? (
                    <div className="pip-grid">
                      {PIP_LAYOUTS[card.rank].map((pip, idx) => (
                        <span
                          key={idx}
                          className={`pip-item ${pip.flip ? 'is-flipped' : ''}`}
                          style={{ left: `${pip.x}%`, top: `${pip.y}%` }}
                        >
                          <SuitIcon suit={card.suit as StandardSuit} />
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>

                {/* Bottom-right corner index */}
                <div className="card-corner card-corner-br">
                  <span className={`card-rank-text ${isJoker ? 'is-joker-label' : ''}`}>
                    {rankLabel}
                  </span>
                  {!isJoker && (
                    <SuitIcon
                      suit={card.suit as StandardSuit}
                      className="card-corner-pip"
                    />
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </button>
    </div>
  );
}

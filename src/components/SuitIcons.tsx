import type { StandardSuit } from '../types/game';

interface IconProps {
  className?: string;
}

export function SuitIcon({ suit, className }: { suit: StandardSuit; className?: string }) {
  switch (suit) {
    case 'spades':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M12 2.2C7.4 7.7 3.2 10.9 3.2 14.8c0 2.7 2 4.7 4.5 4.7 1.5 0 2.7-.7 3.4-1.8-.2 1.9-1.1 3.7-2.6 4.8h7c-1.5-1.1-2.4-2.9-2.6-4.8.7 1.1 1.9 1.8 3.4 1.8 2.5 0 4.5-2 4.5-4.7 0-3.9-4.2-7.1-8.8-12.6z" />
        </svg>
      );
    case 'hearts':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M12 21.1C6.2 16.5 2.4 13.1 2.4 8.7c0-3 2.3-5.3 5.2-5.3 1.8 0 3.4.9 4.4 2.4 1-1.5 2.6-2.4 4.4-2.4 2.9 0 5.2 2.3 5.2 5.3 0 4.4-3.8 7.8-9.6 12.4z" />
        </svg>
      );
    case 'diamonds':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M12 1.8L20.6 12 12 22.2 3.4 12z" />
        </svg>
      );
    case 'clubs':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M12 2.4a4.2 4.2 0 0 0-3.8 6c-2.6-.3-5 1.8-5 4.4 0 2.5 2 4.4 4.5 4.4 1.2 0 2.3-.5 3.1-1.3-.2 2.1-1.1 4-2.5 5.2h7.4c-1.4-1.2-2.3-3.1-2.5-5.2.8.8 1.9 1.3 3.1 1.3 2.5 0 4.5-1.9 4.5-4.4 0-2.6-2.4-4.7-5-4.4a4.2 4.2 0 0 0-3.8-6z" />
        </svg>
      );
  }
}

export function CourtCrownIcon({ rank, className }: { rank: number; className?: string }) {
  // Subtle distinct heraldic crest for J (11), Q (12), K (13)
  if (rank === 11) {
    // Jack: feathered plume / chevron badge
    return (
      <svg viewBox="0 0 32 22" className={className} fill="currentColor" aria-hidden="true">
        <path d="M4 17h24v3H4v-3zm2-2l4-10 6 5 6-5 4 10H6z" opacity="0.9" />
        <circle cx="16" cy="5" r="2.2" />
      </svg>
    );
  }
  if (rank === 12) {
    // Queen: graceful 5-point tiara
    return (
      <svg viewBox="0 0 32 22" className={className} fill="currentColor" aria-hidden="true">
        <path d="M4 17.5h24v2.6H4v-2.6zm1-2L3.5 7l6.5 4.5L16 3l6 8.5L28.5 7 27 15.5H5z" />
        <circle cx="16" cy="2.6" r="1.8" />
        <circle cx="3.8" cy="6.6" r="1.5" />
        <circle cx="28.2" cy="6.6" r="1.5" />
      </svg>
    );
  }
  // King: royal imperial crown
  return (
    <svg viewBox="0 0 32 22" className={className} fill="currentColor" aria-hidden="true">
      <path d="M4 17.5h24v2.8H4v-2.8zm1-2L2.5 7l7 4.2L16 2.6l6.5 8.6L29.5 7 27 15.5H5z" />
      <rect x="14.9" y="0.4" width="2.2" height="4.2" rx="0.6" />
      <rect x="13.4" y="1.6" width="5.2" height="1.8" rx="0.6" />
    </svg>
  );
}

export function JokerEmblem({ className }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="currentColor" aria-hidden="true">
      {/* Three-point jester cap */}
      <path d="M12 31c0-6 2.5-10 5.5-12-3-2.4-7-2.2-10 .8 2.4-5.2 7.2-8.4 12.2-7.6L24 5.5l4.3 6.7c5-.8 9.8 2.4 12.2 7.6-3-3-7-3.2-10-.8 3 2 5.5 6 5.5 12H12z" />
      {/* Bells */}
      <circle cx="7" cy="21" r="2.8" />
      <circle cx="41" cy="21" r="2.8" />
      <circle cx="24" cy="5" r="3" />
      {/* Rim & star */}
      <rect x="10.5" y="33" width="27" height="4.5" rx="2.2" />
      <path
        d="M24 39.5l1.6 3.1 3.4.5-2.5 2.4.6 3.4-3.1-1.6-3.1 1.6.6-3.4-2.5-2.4 3.4-.5z"
        opacity="0.7"
        transform="translate(0 -3) scale(0.85)"
        style={{ transformOrigin: '24px 41px' }}
      />
    </svg>
  );
}

export function CardBackOrnament({ className }: IconProps) {
  return (
    <svg viewBox="0 0 36 36" className={className} fill="none" aria-hidden="true">
      <path
        d="M18 4l3.6 10.4L32 18l-10.4 3.6L18 32l-3.6-10.4L4 18l10.4-3.6L18 4z"
        fill="#f0d07e"
        opacity="0.88"
      />
      <circle cx="18" cy="18" r="3.4" fill="#7b1724" stroke="#f0d07e" strokeWidth="1.2" />
    </svg>
  );
}

export function VolumeOnIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" stroke="none" />
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
    </svg>
  );
}

export function VolumeOffIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" stroke="none" />
      <line x1="23" y1="9" x2="17" y2="15" />
      <line x1="17" y1="9" x2="23" y2="15" />
    </svg>
  );
}

export function HelpIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9.5" />
      <path d="M9.4 9a2.8 2.8 0 0 1 5.4 1c0 1.8-2.8 2.4-2.8 4" />
      <circle cx="12" cy="17.2" r="0.6" fill="currentColor" />
    </svg>
  );
}

export function RefreshIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12a9 9 0 1 1-2.64-6.36" />
      <polyline points="21 3 21 9 15 9" />
    </svg>
  );
}

export function BrandSpadeIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} width="18" height="18" fill="currentColor" aria-hidden="true">
      <path d="M12 2.2C7.4 7.7 3.2 10.9 3.2 14.8c0 2.7 2 4.7 4.5 4.7 1.5 0 2.7-.7 3.4-1.8-.2 1.9-1.1 3.7-2.6 4.8h7c-1.5-1.1-2.4-2.9-2.6-4.8.7 1.1 1.9 1.8 3.4 1.8 2.5 0 4.5-2 4.5-4.7 0-3.9-4.2-7.1-8.8-12.6z" />
    </svg>
  );
}

export function PaletteIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 2.5a9.5 9.5 0 1 0 0 19h1.2a2.3 2.3 0 0 0 2.3-2.3c0-.6-.2-1.2-.6-1.6a1.8 1.8 0 0 1 1.3-3h2.1A3.2 3.2 0 0 0 21.5 11.4 9.5 9.5 0 0 0 12 2.5z" />
      <circle cx="7.5" cy="11.5" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="10.2" cy="7.2" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="15" cy="7.4" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="17.2" cy="11" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  );
}

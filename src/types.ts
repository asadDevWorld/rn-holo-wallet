import type { DerivedValue } from 'react-native-reanimated';

/** A tilt vector, each axis roughly -1..1. Shared or derived values both work. */
export interface Tilt {
  x: DerivedValue<number>;
  y: DerivedValue<number>;
}

/** Moments a haptic fits: a wallet card was tapped, or a card flipped to its other face. */
export type HoloHapticEvent = 'select' | 'flip';

export interface Ticket {
  id: string;
  event: string;
  date: string;
  venue: string;
  holder: string;
  seat: string;
  gate: string;
  /** Background gradient, top-left to bottom-right. One colour fills solid. */
  tint: readonly string[];
  /** Printed on the back and used as the seed of the default code block. */
  code: string;
  /** Small print on the back. */
  terms?: string;
}

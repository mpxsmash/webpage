export type GameId = 'ultimate' | 'melee' | 'sf6';

/** Tipo de evento dentro de un torneo Dageki, deducido de su nombre. */
export type EventKind = 'singles' | 'doubles' | 'rising' | 'other';

export interface Player {
  /** ID de jugador de start.gg: se mantiene aunque cambie el tag. */
  id: string;
  gamerTag: string;
  /** false si jugó sin cuenta de start.gg vinculada (no suma puntos hasta vincularla). */
  linked: boolean;
}

export interface Standing {
  placement: number;
  /** Uno en singles, dos en dobles. */
  players: Player[];
  /** Perdió todos sus sets por DQ: 0 puntos y el torneo no cuenta. */
  noShow: boolean;
}

/** Set jugado de verdad (sin DQ), por ID de jugador. */
export interface EventSet {
  winnerId: string;
  loserId: string;
}

export interface TournamentEvent {
  id: string;
  name: string;
  game: GameId | null;
  kind: EventKind;
  /** El bracket está cerrado en start.gg; antes de eso no reparte puntos. */
  completed: boolean;
  numEntrants: number;
  /** Vacíos en los eventos que no se rankean (Doubles, otros). */
  standings: Standing[];
  sets: EventSet[];
}

export interface Tournament {
  slug: string;
  name: string;
  /** Unix timestamp en segundos (formato de start.gg). */
  startAt: number | null;
  venue: string | null;
  city: string | null;
  imageUrl: string | null;
  url: string;
  numAttendees: number | null;
  events: TournamentEvent[];
}

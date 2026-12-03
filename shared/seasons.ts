import type { GameId } from './types.js';

export type SeasonStatus = 'en-progreso' | 'finalizada' | 'proximamente';

export interface Season {
  id: string;
  name: string;
  status: SeasonStatus;
  /** Slugs de start.gg, en orden cronológico. */
  tournaments: readonly string[];
}

export const SEASONS: readonly Season[] = [
  {
    id: 's1',
    name: 'Season 1',
    status: 'en-progreso',
    // Los 7 de referencias/propuestaRanking.md. dageki-7 (12 dic 2026) aparece solo cuando se publique en start.gg.
    tournaments: [
      'dageki-returns',
      'dageki-returns-2',
      'dageki-returns-3',
      'dageki-4',
      'dageki-5',
      'dageki-6',
      'dageki-7',
    ],
  },
  { id: 's2', name: 'Season 2', status: 'proximamente', tournaments: [] },
];

/** Solo estos slugs pueden pedirse a /api/tournament (el token es nuestro). */
export const ALLOWED_SLUGS: ReadonlySet<string> = new Set(SEASONS.flatMap((s) => s.tournaments));

export const GAMES: readonly { id: GameId; name: string; startggId: number }[] = [
  { id: 'ultimate', name: 'Smash Bros Ultimate', startggId: 1386 },
  { id: 'melee', name: 'Smash Bros Melee', startggId: 1 },
  { id: 'sf6', name: 'Street Fighter 6', startggId: 43868 },
];

export const SEASON_STATUS_LABEL: Record<SeasonStatus, string> = {
  'en-progreso': 'En progreso',
  finalizada: 'Finalizada',
  proximamente: 'Próximamente',
};

/** Reglas del ranking de la Season 1 (referencias/propuestaRanking.md). */
export type RankingKind = 'principal' | 'rising';

/**
 * Torneos jugados necesarios para aparecer en cada ranking.
 * Rising va sin mínimo por decisión de MPX, aunque la propuesta escrita dice 3 para ambos.
 */
export const MIN_TOURNAMENTS: Record<RankingKind, number> = {
  principal: 3,
  rising: 1,
};

/** [peor posición del nivel, puntos], según los niveles de doble eliminación. */
const POINTS_BY_PLACEMENT: readonly (readonly [number, number])[] = [
  [1, 100],
  [2, 80],
  [3, 65],
  [4, 55],
  [6, 45],
  [8, 36],
  [12, 28],
  [16, 21],
  [24, 15],
  [32, 10],
  [48, 6],
];
const MIN_POINTS = 3; // 49.° en adelante

export function placementPoints(placement: number): number {
  return POINTS_BY_PLACEMENT.find(([worst]) => placement <= worst)?.[1] ?? MIN_POINTS;
}

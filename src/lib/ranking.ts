import { MIN_TOURNAMENTS, placementPoints, type RankingKind } from '../config/ranking';
import type { EventKind, EventSet, GameId, Tournament } from '../../shared/types';

export type { RankingKind };

/** Qué evento de cada torneo cuenta para cada ranking. Doubles no suma a ninguno. */
export const RANKING_EVENT_KIND: Record<RankingKind, EventKind> = {
  principal: 'singles',
  rising: 'rising',
};

export const RANKING_LABEL: Record<RankingKind, string> = {
  principal: 'Ranking Principal',
  rising: 'Rising Ranking',
};

export interface RankingRow {
  rank: number;
  playerId: string;
  gamerTag: string;
  points: number;
  tournaments: number;
}

interface Entry {
  playerId: string;
  gamerTag: string;
  points: number;
  slugs: Set<string>;
  best: number;
  timesBest: number;
}

/** Puntos, luego mejor posición, luego cuántas veces la logró. 0 = siguen empatados. */
function compareBase(a: Entry, b: Entry): number {
  return b.points - a.points || a.best - b.best || b.timesBest - a.timesBest;
}

/** Sets ganados menos perdidos contra los demás empatados (sirve también para empates de 3 o más). */
function headToHead(playerId: string, group: ReadonlySet<string>, sets: readonly EventSet[]): number {
  let balance = 0;
  for (const s of sets) {
    if (s.winnerId === playerId && group.has(s.loserId)) balance++;
    if (s.loserId === playerId && group.has(s.winnerId)) balance--;
  }
  return balance;
}

/**
 * Ranking de la temporada según referencias/propuestaRanking.md:
 * suma directa de los puntos por posición de todos los torneos con el bracket cerrado.
 * - Agrupa por ID de start.gg, no por tag, y muestra el tag más reciente
 *   (se asume `tournaments` en orden cronológico).
 * - No suman los no-shows ni quien jugó sin cuenta vinculada.
 * - Desempates: mejor posición, veces en esa posición, head-to-head, torneos jugados.
 *   Si aun así empatan, comparten posición (1, 1, 3).
 */
export function computeRanking(tournaments: readonly Tournament[], game: GameId, kind: RankingKind): RankingRow[] {
  const byPlayer = new Map<string, Entry>();
  const sets: EventSet[] = [];

  for (const tournament of tournaments) {
    for (const event of tournament.events) {
      if (event.game !== game || event.kind !== RANKING_EVENT_KIND[kind] || !event.completed) continue;
      sets.push(...event.sets);
      for (const { placement, players, noShow } of event.standings) {
        const [player] = players;
        if (!player || players.length !== 1 || noShow || !player.linked) continue;
        const entry = byPlayer.get(player.id) ?? {
          playerId: player.id,
          gamerTag: player.gamerTag,
          points: 0,
          slugs: new Set<string>(),
          best: Infinity,
          timesBest: 0,
        };
        entry.gamerTag = player.gamerTag;
        entry.points += placementPoints(placement);
        entry.slugs.add(tournament.slug);
        if (placement < entry.best) {
          entry.best = placement;
          entry.timesBest = 1;
        } else if (placement === entry.best) {
          entry.timesBest++;
        }
        byPlayer.set(player.id, entry);
      }
    }
  }

  const entries = [...byPlayer.values()].filter((e) => e.slugs.size >= MIN_TOURNAMENTS[kind]).sort(compareBase);

  const rows: RankingRow[] = [];
  for (let start = 0; start < entries.length; ) {
    const first = entries[start]!;
    const tied = entries.filter((e) => compareBase(first, e) === 0);
    const ids = new Set(tied.map((e) => e.playerId));
    const ordered = tied
      .map((e) => ({ e, h2h: headToHead(e.playerId, ids, sets) }))
      .sort((a, b) => b.h2h - a.h2h || b.e.slugs.size - a.e.slugs.size || a.e.gamerTag.localeCompare(b.e.gamerTag));
    ordered.forEach(({ e, h2h }, i) => {
      const prev = ordered[i - 1];
      const same = prev !== undefined && prev.h2h === h2h && prev.e.slugs.size === e.slugs.size;
      rows.push({
        rank: same ? rows[rows.length - 1]!.rank : start + i + 1,
        playerId: e.playerId,
        gamerTag: e.gamerTag,
        points: e.points,
        tournaments: e.slugs.size,
      });
    });
    start += tied.length;
  }
  return rows;
}

import { useEffect, useState } from 'react';
import type { Season } from '../../shared/seasons';
import type { Tournament } from '../../shared/types';

export interface SeasonData {
  /** En el orden de la temporada; solo los que se pudieron cargar. */
  tournaments: Tournament[];
  /** Slugs que no están (todavía) en start.gg. */
  notFound: string[];
  /** Slugs que fallaron al cargar (start.gg caído o límite de peticiones). */
  errored: string[];
}

export type SeasonState = { status: 'loading' } | { status: 'ready'; data: SeasonData } | { status: 'error' };

type FetchResult = Tournament | 'not_found' | 'error';

async function fetchTournament(slug: string): Promise<FetchResult> {
  let res: Response;
  try {
    res = await fetch(`/api/tournament?slug=${encodeURIComponent(slug)}`);
  } catch {
    return 'error';
  }
  if (res.status === 404) return 'not_found';
  if (!res.ok) return 'error';
  return (await res.json()) as Tournament;
}

async function loadSeason(season: Season): Promise<SeasonData> {
  const results = await Promise.all(season.tournaments.map(fetchTournament));
  return {
    tournaments: results.filter((t): t is Tournament => typeof t === 'object'),
    notFound: season.tournaments.filter((_, i) => results[i] === 'not_found'),
    errored: season.tournaments.filter((_, i) => results[i] === 'error'),
  };
}

// Una sola carga por temporada, compartida entre Torneos y Ranking.
const cache = new Map<string, Promise<SeasonData>>();

function getSeason(season: Season): Promise<SeasonData> {
  let promise = cache.get(season.id);
  if (!promise) {
    promise = loadSeason(season);
    // Si algo falló, no se guarda: la próxima vez que se pida se vuelve a intentar.
    promise.then(
      (data) => data.errored.length > 0 && cache.delete(season.id),
      () => cache.delete(season.id),
    );
    cache.set(season.id, promise);
  }
  return promise;
}

export function useSeason(season: Season): SeasonState {
  const [state, setState] = useState<SeasonState>({ status: 'loading' });
  useEffect(() => {
    let active = true;
    setState({ status: 'loading' });
    getSeason(season).then(
      (data) => active && setState({ status: 'ready', data }),
      () => active && setState({ status: 'error' }),
    );
    return () => {
      active = false;
    };
  }, [season]);
  return state;
}

// Cliente de start.gg que solo se ejecuta en el servidor (usa el token).
import { GAMES } from '../../shared/seasons.js';
import type { EventKind, EventSet, GameId, Standing, Tournament, TournamentEvent } from '../../shared/types.js';

const ENDPOINT = 'https://api.start.gg/gql/alpha';
/** start.gg limita cada consulta a 1000 objetos: 50 posiciones (~5 c/u) + 100 sets (~5 c/u) caben. */
const STANDINGS_PER_PAGE = 50;
const SETS_PER_PAGE = 100;
const MAX_PAGES = 20;

export class StartggError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

const RATE_LIMIT_RETRIES = 3;
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function gql<T>(token: string, query: string, variables: Record<string, unknown>): Promise<T> {
  let res: Response;
  for (let attempt = 0; ; attempt++) {
    res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ query, variables }),
      signal: AbortSignal.timeout(15_000),
    });
    if (res.status !== 429) break;
    if (attempt >= RATE_LIMIT_RETRIES) throw new StartggError('start.gg rate limit', 429);
    // Límite de start.gg (~80 peticiones/min): espera lo que pida o 2 s, 4 s, 8 s.
    const retryAfter = Number(res.headers.get('retry-after'));
    await sleep(retryAfter > 0 ? retryAfter * 1000 : 2000 * 2 ** attempt);
  }
  if (!res.ok) throw new StartggError(`start.gg HTTP ${res.status}`, 502);
  const body = (await res.json()) as { data?: T; errors?: { message: string }[] };
  if (body.errors?.length || !body.data) {
    throw new StartggError(`start.gg: ${body.errors?.map((e) => e.message).join('; ') ?? 'sin datos'}`, 502);
  }
  return body.data;
}

const TOURNAMENT_QUERY = /* GraphQL */ `
  query Tournament($slug: String!) {
    tournament(slug: $slug) {
      name
      slug
      startAt
      venueName
      venueAddress
      city
      numAttendees
      images { type url }
      events { id name state numEntrants videogame { id } }
    }
  }
`;

const RESULTS_QUERY = /* GraphQL */ `
  query Results($eventId: ID!, $page: Int!, $standingsPerPage: Int!, $setsPerPage: Int!) {
    event(id: $eventId) {
      standings(query: { page: $page, perPage: $standingsPerPage }) {
        pageInfo { totalPages }
        nodes {
          placement
          entrant { id participants { player { id gamerTag user { id } } } }
        }
      }
      sets(page: $page, perPage: $setsPerPage, sortType: STANDARD) {
        pageInfo { totalPages }
        nodes { winnerId displayScore slots { entrant { id } } }
      }
    }
  }
`;

interface RawTournament {
  name: string;
  slug: string;
  startAt: number | null;
  venueName: string | null;
  venueAddress: string | null;
  city: string | null;
  numAttendees: number | null;
  images: { type: string; url: string }[] | null;
  events: { id: number | string; name: string; state: string | null; numEntrants: number | null; videogame: { id: number | string } | null }[] | null;
}

type RawId = number | string;

export interface RawStanding {
  placement: number;
  entrant: {
    id: RawId;
    participants: { player: { id: RawId; gamerTag: string; user: { id: RawId } | null } | null }[] | null;
  } | null;
}

export interface RawSet {
  winnerId: RawId | null;
  displayScore: string | null;
  slots: { entrant: { id: RawId } | null }[] | null;
}

interface RawResults {
  event: {
    standings: { pageInfo: { totalPages: number }; nodes: RawStanding[] } | null;
    sets: { pageInfo: { totalPages: number }; nodes: RawSet[] } | null;
  } | null;
}

export function classifyEvent(name: string): EventKind {
  if (/rising/i.test(name)) return 'rising';
  if (/doubles|dobles|2v2/i.test(name)) return 'doubles';
  if (/redemption|amateur|crew|squad/i.test(name)) return 'other';
  return 'singles';
}

function gameFromStartggId(id: number | string | undefined): GameId | null {
  return GAMES.find((g) => String(g.startggId) === String(id))?.id ?? null;
}

/**
 * Convierte la respuesta de start.gg en posiciones y sets jugados.
 * - `noShow`: perdió todos sus sets por DQ (aunque start.gg le dé una posición).
 * - `sets`: solo sets de verdad (sin DQ ni byes), para el head-to-head.
 */
export function normalizeResults(rawStandings: RawStanding[], rawSets: RawSet[]): { standings: Standing[]; sets: EventSet[] } {
  const finished = rawSets.flatMap((s) => {
    const entrants = (s.slots ?? []).flatMap((slot) => (slot.entrant ? [String(slot.entrant.id)] : []));
    const winner = s.winnerId === null ? null : String(s.winnerId);
    const loser = entrants.find((id) => id !== winner);
    if (winner === null || entrants.length !== 2 || !loser) return [];
    return [{ winner, loser, dq: s.displayScore === 'DQ' }];
  });

  const standings: Standing[] = [];
  const playerOf = new Map<string, string>();
  for (const { placement, entrant } of rawStandings) {
    if (!entrant) continue;
    const entrantId = String(entrant.id);
    const players = (entrant.participants ?? []).flatMap(({ player }) =>
      player ? [{ id: String(player.id), gamerTag: player.gamerTag, linked: player.user !== null }] : [],
    );
    const [first] = players;
    if (!first) continue;
    if (players.length === 1) playerOf.set(entrantId, first.id);
    const own = finished.filter((s) => s.winner === entrantId || s.loser === entrantId);
    const noShow = own.length > 0 && own.every((s) => s.dq && s.loser === entrantId);
    standings.push({ placement, players, noShow });
  }

  const sets = finished.flatMap((s) => {
    const winnerId = playerOf.get(s.winner);
    const loserId = playerOf.get(s.loser);
    return !s.dq && winnerId && loserId ? [{ winnerId, loserId }] : [];
  });
  return { standings, sets };
}

async function fetchResults(token: string, eventId: string): Promise<{ standings: Standing[]; sets: EventSet[] }> {
  const standings: RawStanding[] = [];
  const sets: RawSet[] = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const { event } = await gql<RawResults>(token, RESULTS_QUERY, {
      eventId,
      page,
      standingsPerPage: STANDINGS_PER_PAGE,
      setsPerPage: SETS_PER_PAGE,
    });
    standings.push(...(event?.standings?.nodes ?? []));
    sets.push(...(event?.sets?.nodes ?? []));
    if (page >= Math.max(event?.standings?.pageInfo.totalPages ?? 0, event?.sets?.pageInfo.totalPages ?? 0)) break;
  }
  return normalizeResults(standings, sets);
}

// Caché en memoria del proceso: en `pnpm dev` evita repetir ~20 consultas por recarga,
// y en Vercel ayuda mientras la función sigue "caliente" (además de la caché de la CDN).
const CACHE_TTL_MS = 10 * 60 * 1000;
const cache = new Map<string, { expires: number; value: Promise<Tournament | null> }>();

/** Devuelve null si el torneo no existe en start.gg. Peticiones simultáneas comparten consulta. */
export function fetchTournament(token: string, slug: string): Promise<Tournament | null> {
  const hit = cache.get(slug);
  if (hit && hit.expires > Date.now()) return hit.value;
  const value = fetchTournamentUncached(token, slug);
  cache.set(slug, { expires: Date.now() + CACHE_TTL_MS, value });
  value.catch(() => cache.delete(slug)); // los errores no se guardan
  return value;
}

async function fetchTournamentUncached(token: string, slug: string): Promise<Tournament | null> {
  const { tournament: t } = await gql<{ tournament: RawTournament | null }>(token, TOURNAMENT_QUERY, { slug });
  if (!t) return null;

  // Las consultas van en serie a propósito: start.gg permite ~80 peticiones/minuto.
  const events: TournamentEvent[] = [];
  for (const e of t.events ?? []) {
    const id = String(e.id);
    const kind = classifyEvent(e.name);
    // Solo Singles y Rising se rankean: no se gastan consultas en los demás.
    const ranked = kind === 'singles' || kind === 'rising';
    events.push({
      id,
      name: e.name,
      game: gameFromStartggId(e.videogame?.id),
      kind,
      completed: e.state === 'COMPLETED',
      numEntrants: e.numEntrants ?? 0,
      ...(ranked ? await fetchResults(token, id) : { standings: [], sets: [] }),
    });
  }

  const image = t.images?.find((i) => i.type === 'profile') ?? t.images?.find((i) => i.type === 'banner');
  return {
    slug,
    name: t.name,
    startAt: t.startAt,
    venue: t.venueName ?? t.venueAddress,
    city: t.city,
    imageUrl: image?.url ?? null,
    url: `https://www.start.gg/tournament/${slug}`,
    numAttendees: t.numAttendees,
    events,
  };
}

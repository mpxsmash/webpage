import { describe, expect, it } from 'vitest';
import { placementPoints } from '../config/ranking';
import { computeRanking } from './ranking';
import type { EventSet, Standing, Tournament, TournamentEvent } from '../../shared/types';

const solo = (placement: number, id: string, extra: { tag?: string; linked?: boolean; noShow?: boolean } = {}): Standing => ({
  placement,
  players: [{ id, gamerTag: extra.tag ?? id, linked: extra.linked ?? true }],
  noShow: extra.noShow ?? false,
});

let nextId = 0;
function t(standings: Standing[], overrides: Partial<TournamentEvent> = {}): Tournament {
  const slug = `t${++nextId}`;
  const event: TournamentEvent = {
    id: slug, name: 'Singles', game: 'ultimate', kind: 'singles', completed: true,
    numEntrants: standings.length, standings, sets: [], ...overrides,
  };
  return { slug, name: slug, startAt: null, venue: null, city: null, imageUrl: null, url: '', numAttendees: null, events: [event] };
}
const principal = (ts: Tournament[]) => computeRanking(ts, 'ultimate', 'principal');
const rising = (ts: Tournament[]) => computeRanking(ts, 'ultimate', 'rising');
const risingT = (standings: Standing[], sets: EventSet[] = []) => t(standings, { kind: 'rising', sets });

describe('placementPoints', () => {
  it.each([
    [1, 100], [2, 80], [3, 65], [4, 55], [5, 45], [7, 36], [9, 28], [13, 21], [17, 15], [25, 10], [33, 6], [49, 3], [65, 3],
  ])('%i.° → %i', (placement, points) => expect(placementPoints(placement)).toBe(points));
});

describe('computeRanking', () => {
  it('reproduce el ejemplo de la propuesta (273, 225, 130)', () => {
    const rows = principal([
      t([solo(1, 'A'), solo(2, 'B'), solo(9, 'C')]),
      t([solo(1, 'B'), solo(5, 'A'), solo(13, 'C')]),
      t([solo(3, 'B'), solo(7, 'C')]),
      t([solo(2, 'A'), solo(5, 'C'), solo(9, 'B')]),
    ]);
    expect(rows.map((r) => [r.rank, r.playerId, r.points, r.tournaments])).toEqual([
      [1, 'B', 273, 4], [2, 'A', 225, 3], [3, 'C', 130, 4],
    ]);
  });

  it('Principal pide 3 torneos; Rising no tiene mínimo', () => {
    expect(principal([t([solo(1, 'a')]), t([solo(1, 'a')])])).toEqual([]);
    expect(principal([t([solo(1, 'a')]), t([solo(1, 'a')]), t([solo(1, 'a')])])).toHaveLength(1);
    expect(rising([risingT([solo(1, 'a')])])).toHaveLength(1);
  });

  it('un no-show no suma ni cuenta para el mínimo', () => {
    expect(principal([t([solo(1, 'a')]), t([solo(1, 'a')]), t([solo(33, 'a', { noShow: true })])])).toEqual([]);
  });

  it('no suma sin cuenta vinculada ni con el bracket abierto', () => {
    expect(rising([risingT([solo(1, 'a', { linked: false })])])).toEqual([]);
    expect(rising([t([solo(1, 'a')], { kind: 'rising', completed: false })])).toEqual([]);
  });

  it('agrupa por ID aunque cambie el tag y muestra el más reciente', () => {
    const rows = rising([risingT([solo(1, 'p', { tag: 'Viejo' })]), risingT([solo(2, 'p', { tag: 'Nuevo' })])]);
    expect(rows).toEqual([{ rank: 1, playerId: 'p', gamerTag: 'Nuevo', points: 180, tournaments: 2 }]);
  });

  it('separa juegos y tipos de evento', () => {
    const ts = [risingT([solo(1, 'r')]), t([solo(1, 's')]), t([solo(1, 'm')], { kind: 'rising', game: 'melee' })];
    expect(rising(ts).map((r) => r.playerId)).toEqual(['r']);
    expect(computeRanking(ts, 'melee', 'rising').map((r) => r.playerId)).toEqual(['m']);
  });

  it('desempata por mejor posición', () => {
    // a: 4.° + 5.° = 100; z: 1.° = 100, con mejor posición.
    const rows = rising([risingT([solo(1, 'z'), solo(4, 'a')]), risingT([solo(5, 'a')])]);
    expect(rows.map((r) => [r.rank, r.playerId, r.points])).toEqual([[1, 'z', 100], [2, 'a', 100]]);
  });

  it('desempata por head-to-head y, si no hay, comparten posición', () => {
    const tied = [solo(5, 'a'), solo(5, 'b'), solo(7, 'c')];
    expect(rising([risingT(tied, [{ winnerId: 'b', loserId: 'a' }])]).map((r) => [r.rank, r.playerId])).toEqual([
      [1, 'b'], [2, 'a'], [3, 'c'],
    ]);
    expect(rising([risingT(tied)]).map((r) => r.rank)).toEqual([1, 1, 3]);
  });
});

import { describe, expect, it } from 'vitest';
import { classifyEvent, normalizeResults, type RawSet, type RawStanding } from './startgg.js';

describe('classifyEvent', () => {
  it.each([
    ['Dageki Singles', 'singles'],
    ['Ultimate Singles', 'singles'],
    ['Dageki Doubles', 'doubles'],
    ['Dobles 2v2', 'doubles'],
    ['Dageki Rising', 'rising'],
    ['Singles Redemption', 'other'],
  ] as const)('%s → %s', (name, kind) => {
    expect(classifyEvent(name)).toBe(kind);
  });
});

describe('normalizeResults', () => {
  const standing = (id: number, placement: number, linked = true): RawStanding => ({
    placement,
    entrant: { id, participants: [{ player: { id: `p${id}`, gamerTag: `P${id}`, user: linked ? { id } : null } }] },
  });
  const set = (winner: number, loser: number, displayScore = 'A 2 - B 0'): RawSet => ({
    winnerId: winner,
    displayScore,
    slots: [{ entrant: { id: winner } }, { entrant: { id: loser } }],
  });

  it('marca no-show solo a quien perdió todos sus sets por DQ', () => {
    const { standings, sets } = normalizeResults(
      [standing(1, 1), standing(2, 2), standing(3, 3), standing(4, 4, false)],
      // 3: dos DQ. 2: un set jugado y luego DQ.
      [set(1, 3, 'DQ'), set(4, 3, 'DQ'), set(2, 4), set(1, 2, 'DQ')],
    );
    expect(standings.map((s) => s.noShow)).toEqual([false, false, true, false]);
    expect(standings.map((s) => s.players[0]?.linked)).toEqual([true, true, true, false]);
    expect(sets).toEqual([{ winnerId: 'p2', loserId: 'p4' }]);
  });
});

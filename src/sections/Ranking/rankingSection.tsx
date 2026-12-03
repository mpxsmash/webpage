import './rankingSection.css';
import { useMemo, useState } from 'react';
import { GAMES, SEASONS, SEASON_STATUS_LABEL, type Season } from '../../../shared/seasons';
import type { GameId } from '../../../shared/types';
import { MIN_TOURNAMENTS } from '../../config/ranking';
import { RANKING_LABEL, computeRanking, type RankingKind } from '../../lib/ranking';
import { useSeason } from '../../lib/useSeason';

const PAGE_SIZE = 8;

interface Selection {
  game: GameId;
  season: Season;
  kind: RankingKind;
}

function Choice<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly { value: T; label: string; hint?: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="choice">
      <legend className="choice__legend">{label}</legend>
      <div className="choice__options">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            className="choice__option"
            aria-pressed={o.value === value}
            onClick={() => onChange(o.value)}
          >
            <span>{o.label}</span>
            {o.hint && <span className="choice__hint">{o.hint}</span>}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

/** Vista 1 del boceto: el usuario elige qué ranking quiere ver. */
function RankingMenu({ initial, onSubmit }: { initial: Selection; onSubmit: (s: Selection) => void }) {
  const [game, setGame] = useState(initial.game);
  const [seasonId, setSeasonId] = useState(initial.season.id);
  const [kind, setKind] = useState(initial.kind);
  const season = SEASONS.find((s) => s.id === seasonId) ?? initial.season;

  return (
    <form
      className="ranking-menu"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({ game, season, kind });
      }}
    >
      <Choice label="Juego" options={GAMES.map((g) => ({ value: g.id, label: g.name }))} value={game} onChange={setGame} />
      <Choice
        label="Temporada"
        options={SEASONS.map((s) => ({ value: s.id, label: s.name, hint: SEASON_STATUS_LABEL[s.status] }))}
        value={seasonId}
        onChange={setSeasonId}
      />
      <Choice
        label="Ranking"
        options={(Object.keys(RANKING_LABEL) as RankingKind[]).map((k) => ({ value: k, label: RANKING_LABEL[k] }))}
        value={kind}
        onChange={setKind}
      />
      <button type="submit" className="primary-button">
        Ver ranking
      </button>
    </form>
  );
}

/** Vista 2 del boceto: la tabla, de 8 en 8. */
function RankingTable({ selection, onBack }: { selection: Selection; onBack: () => void }) {
  const state = useSeason(selection.season);
  const [visible, setVisible] = useState(PAGE_SIZE);
  const rows = useMemo(
    () => (state.status === 'ready' ? computeRanking(state.data.tournaments, selection.game, selection.kind) : []),
    [state, selection],
  );
  const gameName = GAMES.find((g) => g.id === selection.game)?.name ?? '';

  const incomplete =
    state.status === 'ready' && state.data.errored.length > 0 ? (
      <p className="note note--warning">
        Ranking incompleto: no se pudieron cargar {state.data.errored.length} torneo(s). Recarga la página en un momento.
      </p>
    ) : null;

  let body;
  if (state.status === 'loading' && selection.season.tournaments.length > 0) {
    body = <p className="empty-box">Cargando resultados…</p>;
  } else if (state.status === 'error') {
    body = <p className="empty-box">No se pudo cargar el ranking. Intenta recargar la página.</p>;
  } else if (rows.length === 0) {
    body = <p className="empty-box">Todavía no hay resultados para este ranking.</p>;
  } else {
    body = (
      <>
        <div className="table-box">
          <table className="ranking-table">
            <thead>
              <tr>
                <th scope="col">Rank</th>
                <th scope="col">Player</th>
                <th scope="col" className="num">Points</th>
                <th scope="col" className="num">Tournaments</th>
              </tr>
            </thead>
            <tbody>
              {rows.slice(0, visible).map((row) => (
                <tr key={row.playerId} className={row.rank <= 3 ? `top top-${row.rank}` : undefined}>
                  <td className="rank">#{row.rank}</td>
                  <td className="player">{row.gamerTag}</td>
                  <td className="num points">{row.points.toLocaleString('es-MX')}</td>
                  <td className="num">{row.tournaments}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="note">
          Mostrando {Math.min(visible, rows.length)} de {rows.length} players
          {MIN_TOURNAMENTS[selection.kind] > 1 && ` · Mínimo ${MIN_TOURNAMENTS[selection.kind]} torneos para aparecer`}
        </p>
        {visible < rows.length && (
          <button type="button" className="primary-button" onClick={() => setVisible((v) => v + PAGE_SIZE)}>
            Ver más players
          </button>
        )}
      </>
    );
  }

  return (
    <div className="ranking-view">
      <header className="ranking-view__header">
        <div>
          <p className="ranking-view__game">{gameName}</p>
          <h3 className="ranking-view__title">
            {RANKING_LABEL[selection.kind]} · <span className="accent nowrap">{selection.season.name}</span>
          </h3>
        </div>
        <button type="button" className="link-button" onClick={onBack}>
          ← Cambiar ranking
        </button>
      </header>
      {incomplete}
      {body}
    </div>
  );
}

const DEFAULT_SELECTION: Selection = {
  game: 'ultimate',
  season: SEASONS[0] ?? { id: 'none', name: '—', status: 'proximamente', tournaments: [] },
  kind: 'principal',
};

export function RankingSection() {
  const [selection, setSelection] = useState<Selection | null>(null);
  const [lastChoice, setLastChoice] = useState<Selection>(DEFAULT_SELECTION);

  return (
    <section id="ranking" className="section">
      <h2 className="section__title">
        <span className="accent">Ranking</span> de players
      </h2>
      {selection ? (
        <RankingTable
          key={`${selection.game}-${selection.season.id}-${selection.kind}`}
          selection={selection}
          onBack={() => setSelection(null)}
        />
      ) : (
        <RankingMenu
          initial={lastChoice}
          onSubmit={(s) => {
            setLastChoice(s);
            setSelection(s);
          }}
        />
      )}
    </section>
  );
}

import './torneosSection.css';
import { TournamentCard } from './TournamentCard';
import { SEASONS, SEASON_STATUS_LABEL, type Season } from '../../../shared/seasons';
import { useSeason } from '../../lib/useSeason';

function SeasonRow({ season }: { season: Season }) {
  const state = useSeason(season);

  let content;
  if (season.tournaments.length === 0) {
    content = <p className="empty-box">Los torneos de esta temporada se anunciarán pronto.</p>;
  } else if (state.status === 'loading') {
    content = (
      <div className="tournament-grid" aria-busy="true">
        {season.tournaments.map((slug) => (
          <div key={slug} className="tournament-card tournament-card--skeleton" />
        ))}
      </div>
    );
  } else if (state.status === 'error') {
    content = <p className="empty-box">No se pudieron cargar los torneos. Intenta recargar la página.</p>;
  } else {
    content = (
      <>
        <div className="tournament-grid">
          {state.data.tournaments.map((t, i) => (
            <TournamentCard key={t.slug} tournament={t} index={i} />
          ))}
        </div>
        {state.data.errored.length > 0 && (
          <p className="note">
            No se pudieron cargar {state.data.errored.length} torneo(s) desde start.gg. Recarga la página en un momento.
          </p>
        )}
        {state.data.notFound.length > 0 && (
          <p className="note">Próximamente (aún sin publicar en start.gg): {state.data.notFound.join(', ')}</p>
        )}
      </>
    );
  }

  return (
    <div className="season-row">
      <header className="season-row__header">
        <h3 className="season-row__title">{season.name}</h3>
        <span className={`status-pill status-pill--${season.status}`}>{SEASON_STATUS_LABEL[season.status]}</span>
      </header>
      {content}
    </div>
  );
}

export function TorneosSection() {
  return (
    <section id="torneos" className="section">
      <h2 className="section__title">
        <span className="accent">Torneos</span> Dageki
      </h2>
      {SEASONS.map((season) => (
        <SeasonRow key={season.id} season={season} />
      ))}
    </section>
  );
}

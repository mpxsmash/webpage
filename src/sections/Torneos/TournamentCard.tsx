import dagekiLogo from '../../assets/dageki-logo.jpeg';
import { localFlyer } from '../../config/flyers';
import { DateBar } from './DateBar';
import type { Tournament } from '../../../shared/types';

/** start.gg casi nunca trae el nombre del lugar, solo la dirección: se muestran sus dos primeras partes. */
function shortVenue(venue: string): string {
  return venue.split(',').slice(0, 2).join(',').trim();
}

export function TournamentCard({ tournament, index }: { tournament: Tournament; index: number }) {
  const entrants = tournament.numAttendees;
  const venue = tournament.venue;
  // Prioridad: flyer propio > imagen de start.gg > logo de Dageki.
  const flyer = localFlyer(tournament.slug);
  const image = flyer ?? tournament.imageUrl;
  return (
    <article className="tournament-card">
      <a
        className="tournament-card__flyer"
        href={flyer ?? tournament.url}
        target="_blank"
        rel="noreferrer"
        title={flyer ? 'Ver flyer completo' : 'Ver en start.gg'}
      >
        {image ? (
          <>
            {/* Los flyers vienen en formatos distintos: se muestran completos sobre una copia desenfocada. */}
            <img className="tournament-card__backdrop" src={image} alt="" aria-hidden="true" />
            <img className="tournament-card__image" src={image} alt={`Flyer de ${tournament.name}`} loading="lazy" />
          </>
        ) : (
          <img className="tournament-card__placeholder" src={dagekiLogo} alt="" />
        )}
        <span className="tournament-card__number">#{index + 1}</span>
      </a>
      <div className="tournament-card__body">
        <h3 className="tournament-card__name">{tournament.name}</h3>
        <DateBar startAt={tournament.startAt} />
        {venue && (
          <a
            className="tournament-card__venue"
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(venue)}`}
            target="_blank"
            rel="noreferrer"
            title={venue}
          >
            <span aria-hidden="true">📍 </span>
            {shortVenue(venue)}
            {tournament.city && !shortVenue(venue).includes(tournament.city) && `, ${tournament.city}`}
          </a>
        )}
        <div className="tournament-card__footer">
          {entrants !== null && (
            <span className="price-tag">
              <span className="price-tag__label">Jugadores</span>
              <span className="price-tag__value">{entrants}</span>
            </span>
          )}
          <a className="link-button" href={tournament.url} target="_blank" rel="noreferrer">
            Ver en start.gg ↗
          </a>
        </div>
      </div>
    </article>
  );
}

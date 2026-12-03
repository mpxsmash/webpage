// La barra de fecha de los flyers ("SÁBADO 21 DE NOVIEMBRE", número grande en verde),
// reacomodada para tarjetas angostas: el número a la izquierda y el texto en dos líneas.
const weekday = new Intl.DateTimeFormat('es-MX', { weekday: 'long' });
const month = new Intl.DateTimeFormat('es-MX', { month: 'long' });

export function DateBar({ startAt }: { startAt: number | null }) {
  if (startAt === null) return <div className="date-bar date-bar--empty">Fecha por definir</div>;
  const date = new Date(startAt * 1000);
  return (
    <time className="date-bar" dateTime={date.toISOString()}>
      <span className="date-bar__day">{date.getDate()}</span>
      <span className="date-bar__words">
        <span>{weekday.format(date)}</span>
        <span>de {month.format(date)}</span>
      </span>
    </time>
  );
}

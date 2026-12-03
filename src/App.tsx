import mpxLogo from './assets/mpx-logo.jpeg';
import { RankingSection } from './sections/Ranking/rankingSection';
import { TorneosSection } from './sections/Torneos/torneosSection';

export function App() {
  return (
    <>
      <header className="site-header">
        <a href="#" className="site-header__logo" aria-label="MPX, inicio">
          <img src={mpxLogo} alt="MPX" />
        </a>
        <nav className="site-header__nav">
          <a href="#torneos">Torneos</a>
          <a href="#ranking">Ranking</a>
        </nav>
      </header>
      <main>
        <TorneosSection />
        <RankingSection />
      </main>
      <footer className="site-footer">
        <p>MPX · Torneos Dageki · Datos de start.gg</p>
        <p lang="en">Nintendo is not a sponsor of or affiliated with this tournament.</p>
        <p>Nintendo no patrocina este torneo ni está afiliado a él.</p>
      </footer>
    </>
  );
}

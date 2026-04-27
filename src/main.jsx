import React from 'react';
import { createRoot } from 'react-dom/client';
import {
  CalendarDays,
  Goal,
  RefreshCw,
  Shield,
  Star,
  Trophy
} from 'lucide-react';
import './styles.css';
import {
  getFixtures,
  getLeagueInfo,
  getStandings,
  getStatus,
  getTopScorers
} from './lib/api.js';
import { FixtureCard } from './components/FixtureCard.jsx';
import { StandingsTable } from './components/StandingsTable.jsx';
import { TopScorers } from './components/TopScorers.jsx';
import { EmptyState } from './components/EmptyState.jsx';
import { Loader } from './components/Loader.jsx';
import { ErrorBox } from './components/ErrorBox.jsx';

const LEAGUES = [
  { id: 39, name: 'Premier League', country: 'Anglia' },
  { id: 140, name: 'La Liga', country: 'Hiszpania' },
  { id: 78, name: 'Bundesliga', country: 'Niemcy' },
  { id: 135, name: 'Serie A', country: 'Włochy' },
  { id: 61, name: 'Ligue 1', country: 'Francja' },
  { id: 106, name: 'Ekstraklasa', country: 'Polska' },
  { id: 2, name: 'Liga Mistrzów', country: 'Europa' }
];

const DEFAULT_SEASON = 2022;
const TIMEZONE = 'Europe/Warsaw';
const FINISHED_STATUSES = new Set(['FT', 'AET', 'PEN']);

function sortByDateAsc(a, b) {
  return new Date(a.fixture?.date || 0) - new Date(b.fixture?.date || 0);
}

function sortByDateDesc(a, b) {
  return new Date(b.fixture?.date || 0) - new Date(a.fixture?.date || 0);
}

function toErrorMessage(error) {
  return error?.message || 'Nie udało się pobrać danych.';
}

function getFixturesFromResponse(response) {
  return response.value?.data?.response || [];
}

function App() {
  const [selectedLeague, setSelectedLeague] = React.useState(LEAGUES[0]);
  const [season, setSeason] = React.useState(DEFAULT_SEASON);
  const [leagueInfo, setLeagueInfo] = React.useState(null);
  const [recentResults, setRecentResults] = React.useState([]);
  const [seasonSchedule, setSeasonSchedule] = React.useState([]);
  const [standings, setStandings] = React.useState([]);
  const [topScorers, setTopScorers] = React.useState([]);
  const [status, setStatus] = React.useState(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState('');
  const [lastUpdated, setLastUpdated] = React.useState(null);

  const selectedLeagueId = selectedLeague.id;

  React.useEffect(() => {
    getStatus()
      .then(setStatus)
      .catch(() => setStatus({ ok: false, hasApiKey: false }));
  }, []);

  const loadDashboard = React.useCallback(async () => {
    setLoading(true);
    setError('');

    const requests = await Promise.allSettled([
      getLeagueInfo({ id: selectedLeagueId, season }),
      getFixtures({ league: selectedLeagueId, season, timezone: TIMEZONE }),
      getStandings({ league: selectedLeagueId, season }),
      getTopScorers({ league: selectedLeagueId, season })
    ]);

    const [leagueRes, fixturesRes, standingsRes, scorersRes] = requests;

    if (leagueRes.status === 'fulfilled') {
      setLeagueInfo(leagueRes.value.data?.response?.[0] || null);
    } else {
      setLeagueInfo(null);
    }

    if (fixturesRes.status === 'fulfilled') {
      const allFixtures = getFixturesFromResponse(fixturesRes);

      const finished = allFixtures
        .filter((item) => FINISHED_STATUSES.has(item.fixture?.status?.short))
        .sort(sortByDateDesc)
        .slice(0, 8);

      const notFinished = allFixtures
        .filter((item) => !FINISHED_STATUSES.has(item.fixture?.status?.short))
        .sort(sortByDateAsc)
        .slice(0, 8);

      const firstMatches = allFixtures
        .slice()
        .sort(sortByDateAsc)
        .slice(0, 8);

      setRecentResults(finished);
      setSeasonSchedule(notFinished.length ? notFinished : firstMatches);
    } else {
      setRecentResults([]);
      setSeasonSchedule([]);
    }

    if (standingsRes.status === 'fulfilled') {
      const tableGroups = standingsRes.value.data?.response?.[0]?.league?.standings || [];
      setStandings(tableGroups.flat());
    } else {
      setStandings([]);
    }

    if (scorersRes.status === 'fulfilled') {
      setTopScorers(scorersRes.value.data?.response || []);
    } else {
      setTopScorers([]);
    }

    const mainError = requests.find((item) => item.status === 'rejected');
    if (mainError) {
      setError(toErrorMessage(mainError.reason));
    }

    setLastUpdated(new Date());
    setLoading(false);
  }, [season, selectedLeagueId]);

  React.useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  function handleLeagueChange(event) {
    const league = LEAGUES.find((item) => item.id === Number(event.target.value));
    setSelectedLeague(league || LEAGUES[0]);
  }

  const resultsCount = recentResults.length;
  const scheduleCount = seasonSchedule.length;
  const teamsCount = standings.length;
  const scorersCount = topScorers.length;

  return (
    <main className="app-shell">
      <section className="app-header card">
        <div>
          <h1>Piłkarska strona</h1>
          <p className="header-copy">Wyniki, terminarz, tabela i klasyfikacja strzelców w jednej aplikacji.</p>
          <p className="author-line">Autor: Franciszek Sabiniarz 3 GPM</p>
        </div>

        <div className="status-card compact-status">
          <span className={`status-dot ${status?.hasApiKey ? 'is-ok' : 'is-bad'}`} />
          <div>
            <strong>{status?.hasApiKey ? 'Klucz API działa' : 'Brak klucza API'}</strong>
            <p>{status?.hasApiKey ? 'Aplikacja może pobierać dane z API-Football.' : 'Uzupełnij VITE_API_FOOTBALL_KEY w pliku .env.'}</p>
          </div>
        </div>
      </section>

      <section className="toolbar card">
        <label>
          Liga
          <select value={selectedLeague.id} onChange={handleLeagueChange}>
            {LEAGUES.map((league) => (
              <option key={league.id} value={league.id}>
                {league.name} — {league.country}
              </option>
            ))}
          </select>
        </label>

        <label>
          Sezon
          <input
            type="number"
            min="2018"
            max="2025"
            value={season}
            onChange={(event) => setSeason(Number(event.target.value))}
          />
        </label>

        <button type="button" onClick={loadDashboard} disabled={loading}>
          <RefreshCw size={18} /> Odśwież dane
        </button>
      </section>

      {error && <ErrorBox message={error} />}

      <section className="summary-grid">
        <article className="metric card">
          <CalendarDays />
          <div>
            <span>Wyniki</span>
            <strong>{resultsCount}</strong>
          </div>
        </article>
        <article className="metric card">
          <Shield />
          <div>
            <span>Terminarz</span>
            <strong>{scheduleCount}</strong>
          </div>
        </article>
        <article className="metric card">
          <Trophy />
          <div>
            <span>Drużyny</span>
            <strong>{teamsCount}</strong>
          </div>
        </article>
        <article className="metric card">
          <Goal />
          <div>
            <span>Strzelcy</span>
            <strong>{scorersCount}</strong>
          </div>
        </article>
      </section>

      {leagueInfo && (
        <section className="league-banner card">
          <img src={leagueInfo.league?.logo} alt="logo ligi" />
          <div>
            <p className="eyebrow">{leagueInfo.country?.name}</p>
            <h2>{leagueInfo.league?.name}</h2>
            <p>Sezon: {season}</p>
          </div>
          {lastUpdated && <small>Ostatnia aktualizacja: {lastUpdated.toLocaleTimeString('pl-PL')}</small>}
        </section>
      )}

      {loading ? (
        <Loader />
      ) : (
        <div className="dashboard-grid">
          <section className="card panel">
            <div className="section-heading">
              <div>
                <p className="eyebrow"><Trophy size={16} /> Wyniki</p>
                <h2>Ostatnie wyniki</h2>
              </div>
            </div>

            <div className="fixtures-list">
              {recentResults.length ? (
                recentResults.map((fixture) => (
                  <FixtureCard key={fixture.fixture.id} fixture={fixture} />
                ))
              ) : (
                <EmptyState title="Brak wyników" description="Dla tej ligi i sezonu nie znaleziono zakończonych meczów." />
              )}
            </div>
          </section>

          <section className="card panel">
            <div className="section-heading">
              <div>
                <p className="eyebrow"><CalendarDays size={16} /> Terminarz</p>
                <h2>Mecze sezonu</h2>
              </div>
            </div>

            <div className="fixtures-list">
              {seasonSchedule.length ? (
                seasonSchedule.map((fixture) => (
                  <FixtureCard key={fixture.fixture.id} fixture={fixture} />
                ))
              ) : (
                <EmptyState title="Brak terminarza" description="Dla wybranego sezonu nie znaleziono meczów." />
              )}
            </div>
          </section>

          <section className="card panel standings-panel">
            <div className="section-heading">
              <div>
                <p className="eyebrow"><Shield size={16} /> Tabela</p>
                <h2>Klasyfikacja</h2>
              </div>
            </div>

            {standings.length ? (
              <StandingsTable rows={standings} />
            ) : (
              <EmptyState title="Brak tabeli" description="API może nie udostępniać tabeli dla tej ligi lub sezonu." />
            )}
          </section>

          <section className="card panel scorers-panel">
            <div className="section-heading">
              <div>
                <p className="eyebrow"><Star size={16} /> Strzelcy</p>
                <h2>Najlepsi strzelcy</h2>
              </div>
            </div>

            {topScorers.length ? (
              <TopScorers players={topScorers} />
            ) : (
              <EmptyState title="Brak strzelców" description="Spróbuj wybrać inną ligę albo inny sezon." />
            )}
          </section>
        </div>
      )}
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);

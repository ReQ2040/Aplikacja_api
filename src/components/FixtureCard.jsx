const LIVE_STATUSES = new Set(['1H', 'HT', '2H', 'ET', 'P']);
const FINISHED_STATUSES = new Set(['FT', 'AET', 'PEN']);

function formatTime(isoDate) {
  if (!isoDate) return '--:--';
  return new Intl.DateTimeFormat('pl-PL', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Europe/Warsaw'
  }).format(new Date(isoDate));
}

function getStatusClass(status) {
  if (LIVE_STATUSES.has(status)) return 'status-live';
  if (FINISHED_STATUSES.has(status)) return 'status-finished';
  if (status === 'PST' || status === 'CANC') return 'status-warning';
  return 'status-scheduled';
}

export function FixtureCard({ fixture }) {
  const status = fixture.fixture?.status?.short || 'NS';
  const elapsed = fixture.fixture?.status?.elapsed;
  const isStarted = status !== 'NS';
  const homeGoals = fixture.goals?.home;
  const awayGoals = fixture.goals?.away;

  return (
    <article className="fixture-card">
      <div className="fixture-meta">
        <span>{formatTime(fixture.fixture?.date)}</span>
        <span className={`fixture-status ${getStatusClass(status)}`}>
          {status}{elapsed ? ` · ${elapsed}'` : ''}
        </span>
      </div>

      <div className="fixture-teams">
        <div className="team-row">
          <img src={fixture.teams?.home?.logo} alt="" />
          <strong>{fixture.teams?.home?.name}</strong>
          <span>{isStarted ? homeGoals ?? '-' : '-'}</span>
        </div>
        <div className="team-row">
          <img src={fixture.teams?.away?.logo} alt="" />
          <strong>{fixture.teams?.away?.name}</strong>
          <span>{isStarted ? awayGoals ?? '-' : '-'}</span>
        </div>
      </div>

      <footer>
        <span>{fixture.league?.name}</span>
        <span>{fixture.fixture?.venue?.name || 'Stadion: brak danych'}</span>
      </footer>
    </article>
  );
}

export function TopScorers({ players }) {
  return (
    <div className="scorers-list">
      {players.slice(0, 10).map((item, index) => {
        const stats = item.statistics?.[0] || {};
        return (
          <article className="scorer-row" key={item.player?.id || item.player?.name}>
            <span className="rank">{index + 1}</span>
            <img src={item.player?.photo} alt="" />
            <div>
              <strong>{item.player?.name}</strong>
              <small>{stats.team?.name || 'Drużyna: brak danych'}</small>
            </div>
            <strong className="goals">{stats.goals?.total ?? 0}</strong>
          </article>
        );
      })}
    </div>
  );
}

export function StandingsTable({ rows }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Klub</th>
            <th>M</th>
            <th>W</th>
            <th>R</th>
            <th>P</th>
            <th>BR</th>
            <th>PKT</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={`${row.team?.id}-${row.rank}`}>
              <td>{row.rank}</td>
              <td className="team-cell">
                <img src={row.team?.logo} alt="" />
                <span>{row.team?.name}</span>
              </td>
              <td>{row.all?.played ?? 0}</td>
              <td>{row.all?.win ?? 0}</td>
              <td>{row.all?.draw ?? 0}</td>
              <td>{row.all?.lose ?? 0}</td>
              <td>{row.goalsDiff ?? 0}</td>
              <td><strong>{row.points ?? 0}</strong></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

type ResultRow = {
  id: string;
  student_name: string;
  score: number;
  max_score: number;
  accuracy: number;
  solved_tasks: number;
  total_tasks: number;
  submitted_at: string;
};

export default function ResultsTable({
  rows,
  sessionId,
}: {
  rows: ResultRow[];
  sessionId: string;
}) {
  const exportUrl = `/api/sessions/${sessionId}/export`;

  return (
    <div className="card">
      <div className="space-between">
        <h2>Tulemused</h2>
        <a className="button ghost" href={exportUrl}>Ekspordi CSV</a>
      </div>

      {!rows.length ? (
        <p className="small">Selles sessioonis pole veel tulemusi.</p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Õpilane</th>
              <th>Punktid</th>
              <th>Täpsus</th>
              <th>Lahendatud</th>
              <th>Esitatud</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>{row.student_name}</td>
                <td>{row.score} / {row.max_score}</td>
                <td>{row.accuracy}%</td>
                <td>{row.solved_tasks} / {row.total_tasks}</td>
                <td>{new Date(row.submitted_at).toLocaleString("et-EE")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

"use client";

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

export default function TeacherSessionClient({
  sessionId,
  sessionName,
  joinCode,
  studentUrl,
  results,
}: {
  sessionId: string;
  sessionName: string;
  joinCode: string;
  createdAt: string;
  studentUrl: string;
  results: ResultRow[];
}) {
  const exportUrl = `/api/sessions/${sessionId}/export`;

  return (
    <main className="grid">
      <section className="card">
        <div className="space-between">
          <div>
            <h1>{sessionName}</h1>
            <p className="small">
              Join code: <span className="code">{joinCode}</span>
            </p>
            <p className="small">
              Õpilase link:{" "}
              <a href={studentUrl} target="_blank" rel="noreferrer">
                {studentUrl}
              </a>
            </p>
          </div>

          <div className="row">
            <a className="button ghost" href={exportUrl}>
              Ekspordi CSV
            </a>
            <a className="button ghost" href="/teacher">
              Tagasi
            </a>
          </div>
        </div>
      </section>

      <section className="card">
        <h2>Tulemused</h2>

        {!results.length ? (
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
              {results.map((row) => (
                <tr key={row.id}>
                  <td>{row.student_name}</td>
                  <td>
                    {row.score} / {row.max_score}
                  </td>
                  <td>{row.accuracy}%</td>
                  <td>
                    {row.solved_tasks} / {row.total_tasks}
                  </td>
                  <td>{new Date(row.submitted_at).toLocaleString("et-EE")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </main>
  );
}
"use client";

import { useState } from "react";

type SessionRow = {
  id: string;
  session_name: string;
  join_code: string;
  created_at: string;
};

export default function TeacherDashboardClient({
  userEmail,
  sessions,
}: {
  userEmail: string;
  sessions: SessionRow[];
}) {
  const [sessionName, setSessionName] = useState("");
  const [loading, setLoading] = useState(false);
  const [created, setCreated] = useState<{
    session: {
      id: string;
      session_name: string;
      join_code: string;
      created_at: string;
    };
    studentUrl: string;
  } | null>(null);
  const [error, setError] = useState("");

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setCreated(null);

    try {
      const res = await fetch("/api/sessions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          sessionName,
          simulationSlug: "vedeliku-rohk",
        }),
      });

      const json = await res.json();

      if (!res.ok) {
        setError(json.error || "Sessiooni loomine ebaõnnestus");
        setLoading(false);
        return;
      }

      setCreated(json);
      setSessionName("");
    } catch (err) {
      console.error(err);
      setError("Tekkis ootamatu viga.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid">
      <section className="card">
        <div className="space-between">
          <div>
            <h1>Õpetaja dashboard</h1>
            <p className="small">Tere, {userEmail}</p>
          </div>
          <form action="/auth/signout" method="post">
            <button className="button secondary" type="submit">
              Logi välja
            </button>
          </form>
        </div>
      </section>

      <section className="card">
        <h2>Loo uus sessioon</h2>

        <form onSubmit={handleCreate} className="grid">
          <div>
            <label className="label" htmlFor="sessionName">
              Sessiooni nimi
            </label>
            <input
              id="sessionName"
              className="input"
              value={sessionName}
              onChange={(e) => setSessionName(e.target.value)}
              placeholder="8A vedeliku rõhk"
              required
            />
          </div>

          <button className="button" type="submit" disabled={loading}>
            {loading ? "Loon..." : "Loo sessioon"}
          </button>
        </form>

        {error ? (
          <p className="small" style={{ color: "#b91c1c", marginTop: 12 }}>
            {error}
          </p>
        ) : null}

        {created ? (
          <div className="card" style={{ marginTop: 16 }}>
            <div>
              <strong>Sessioon loodud</strong>
            </div>
            <div className="small">
              Join code: <span className="code">{created.session.join_code}</span>
            </div>
            <div className="small" style={{ marginTop: 8 }}>
              Õpilase link:
            </div>
            <a
              href={created.studentUrl}
              className="small"
              target="_blank"
              rel="noreferrer"
            >
              {created.studentUrl}
            </a>
          </div>
        ) : null}
      </section>

      <section className="card">
        <h2>Sessioonid</h2>

        {!sessions.length ? (
          <p className="small">Sessioone pole veel loodud.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Nimi</th>
                <th>Join code</th>
                <th>Loodud</th>
                <th>Vaade</th>
              </tr>
            </thead>
            <tbody>
              {sessions.map((session) => (
                <tr key={session.id}>
                  <td>{session.session_name}</td>
                  <td>
                    <span className="code">{session.join_code}</span>
                  </td>
                  <td>{new Date(session.created_at).toLocaleString("et-EE")}</td>
                  <td>
                    <a className="button ghost" href={`/teacher/session/${session.id}`}>
                      Ava
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </main>
  );
}
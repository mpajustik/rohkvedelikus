"use client";

import { useEffect, useMemo, useState } from "react";

type ResultRow = {
  id: string;
  student_name: string;
  score: number;
  max_score: number;
  accuracy: number;
  solved_tasks: number;
  total_tasks: number;
  time_left_seconds: number;
  duration_seconds: number | null;
  answers_json: Record<string, unknown> | null;
  notes_json: Array<{ text?: string; time?: string }> | null;
  task_overview_json: Array<Record<string, unknown>> | null;
  submitted_at: string;
};

type FeedbackMap = Record<
  string,
  {
    good: string | null;
    challenge: string | null;
    next_step: string | null;
  }
>;

function formatSeconds(seconds: number | null | undefined) {
  if (typeof seconds !== "number" || Number.isNaN(seconds)) return "—";
  const min = Math.floor(seconds / 60);
  const sec = seconds % 60;
  return `${String(min).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

function pretty(value: unknown) {
  return JSON.stringify(value, null, 2);
}

export default function TeacherSessionClient({
  sessionId,
  sessionName,
  joinCode,
  studentUrl,
  results,
  feedbackByResultId,
}: {
  sessionId: string;
  sessionName: string;
  joinCode: string;
  createdAt: string;
  studentUrl: string;
  results: ResultRow[];
  feedbackByResultId: FeedbackMap;
}) {
  const exportUrl = `/api/sessions/${sessionId}/export`;
  const [selectedResultId, setSelectedResultId] = useState<string | null>(
    results[0]?.id ?? null
  );

  const selectedResult = useMemo(
    () => results.find((r) => r.id === selectedResultId) ?? results[0] ?? null,
    [results, selectedResultId]
  );

  const [good, setGood] = useState("");
  const [challenge, setChallenge] = useState("");
  const [nextStep, setNextStep] = useState("");
  const [feedbackMessage, setFeedbackMessage] = useState("");
  const [savingFeedback, setSavingFeedback] = useState(false);

  useEffect(() => {
    if (!selectedResult) {
      setGood("");
      setChallenge("");
      setNextStep("");
      return;
    }

    const existing = feedbackByResultId[selectedResult.id];
    setGood(existing?.good ?? "");
    setChallenge(existing?.challenge ?? "");
    setNextStep(existing?.next_step ?? "");
    setFeedbackMessage("");
  }, [selectedResult, feedbackByResultId]);

  async function handleSaveFeedback(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!selectedResult) return;

    setSavingFeedback(true);
    setFeedbackMessage("");

    try {
      const res = await fetch(`/api/results/${selectedResult.id}/feedback`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          good,
          challenge,
          nextStep,
        }),
      });

      const json = await res.json();

      if (!res.ok) {
        setFeedbackMessage(json.error || "Tagasiside salvestamine ebaõnnestus.");
        setSavingFeedback(false);
        return;
      }

      setFeedbackMessage("Tagasiside salvestati.");
    } catch (error) {
      console.error(error);
      setFeedbackMessage("Tekkis ootamatu viga.");
    } finally {
      setSavingFeedback(false);
    }
  }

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

      <section className="grid-2">
        <div className="card">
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
                  <tr
                    key={row.id}
                    onClick={() => setSelectedResultId(row.id)}
                    style={{
                      cursor: "pointer",
                      background:
                        row.id === selectedResult?.id ? "#eef4ff" : "transparent",
                    }}
                  >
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
        </div>

        <div className="card">
          <h2>Valitud õpilase detailvaade</h2>

          {!selectedResult ? (
            <p className="small">Vali õpilane tulemuste tabelist.</p>
          ) : (
            <div className="grid">
              <div className="grid-2">
                <div className="card">
                  <div className="small">Õpilane</div>
                  <div className="kpi" style={{ fontSize: "1.1rem" }}>
                    {selectedResult.student_name}
                  </div>
                </div>

                <div className="card">
                  <div className="small">Tulemus</div>
                  <div className="kpi" style={{ fontSize: "1.1rem" }}>
                    {selectedResult.score} / {selectedResult.max_score}
                  </div>
                </div>

                <div className="card">
                  <div className="small">Täpsus</div>
                  <div className="kpi" style={{ fontSize: "1.1rem" }}>
                    {selectedResult.accuracy}%
                  </div>
                </div>

                <div className="card">
                  <div className="small">Lahendatud</div>
                  <div className="kpi" style={{ fontSize: "1.1rem" }}>
                    {selectedResult.solved_tasks} / {selectedResult.total_tasks}
                  </div>
                </div>

                <div className="card">
                  <div className="small">Aeg jäänud</div>
                  <div className="kpi" style={{ fontSize: "1.1rem" }}>
                    {formatSeconds(selectedResult.time_left_seconds)}
                  </div>
                </div>

                <div className="card">
                  <div className="small">Kestus</div>
                  <div className="kpi" style={{ fontSize: "1.1rem" }}>
                    {formatSeconds(selectedResult.duration_seconds)}
                  </div>
                </div>
              </div>

              <div className="card">
                <h3>Õpetaja tagasiside</h3>

                <form onSubmit={handleSaveFeedback} className="grid">
                  <div>
                    <label className="label" htmlFor="good">
                      Mis läks hästi?
                    </label>
                    <textarea
                      id="good"
                      className="textarea"
                      value={good}
                      onChange={(e) => setGood(e.target.value)}
                      placeholder="Näiteks: arvutuskäik oli korrektne"
                    />
                  </div>

                  <div>
                    <label className="label" htmlFor="challenge">
                      Mis valmistas raskusi?
                    </label>
                    <textarea
                      id="challenge"
                      className="textarea"
                      value={challenge}
                      onChange={(e) => setChallenge(e.target.value)}
                      placeholder="Näiteks: anuma kuju mõju või ühikute kasutamine"
                    />
                  </div>

                  <div>
                    <label className="label" htmlFor="nextStep">
                      Järgmine samm
                    </label>
                    <textarea
                      id="nextStep"
                      className="textarea"
                      value={nextStep}
                      onChange={(e) => setNextStep(e.target.value)}
                      placeholder="Näiteks: lisaülesanded sügavuse ja tiheduse võrdlemiseks"
                    />
                  </div>

                  <div className="row">
                    <button className="button" type="submit" disabled={savingFeedback}>
                      {savingFeedback ? "Salvestan..." : "Salvesta tagasiside"}
                    </button>
                  </div>
                </form>

                {feedbackMessage ? (
                  <p className="small" style={{ marginTop: 12 }}>
                    {feedbackMessage}
                  </p>
                ) : null}
              </div>

              <div className="card">
                <h3>answers_json</h3>
                <pre
                  style={{
                    margin: 0,
                    whiteSpace: "pre-wrap",
                    wordBreak: "break-word",
                    fontSize: "0.9rem",
                  }}
                >
                  {pretty(selectedResult.answers_json ?? {})}
                </pre>
              </div>

              <div className="card">
                <h3>notes_json</h3>
                {!selectedResult.notes_json?.length ? (
                  <p className="small">Märkusi ei ole.</p>
                ) : (
                  <div className="grid">
                    {selectedResult.notes_json.map((note, index) => (
                      <div className="card" key={index}>
                        <div>
                          <strong>{index + 1}.</strong> {note.text ?? ""}
                        </div>
                        <div className="small">{note.time ?? ""}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="card">
                <h3>task_overview_json</h3>
                {!selectedResult.task_overview_json?.length ? (
                  <p className="small">Ülesannete detailinfot ei ole.</p>
                ) : (
                  <table className="table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Pealkiri</th>
                        <th>Vastus</th>
                        <th>Õige</th>
                        <th>Katsed</th>
                        <th>Punktid</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedResult.task_overview_json.map((task, index) => (
                        <tr key={index}>
                          <td>{String(task.id ?? "—")}</td>
                          <td>{String(task.title ?? "—")}</td>
                          <td>{String(task.userVal ?? "—")}</td>
                          <td>{String(task.solved ?? "—")}</td>
                          <td>{String(task.attempts ?? "—")}</td>
                          <td>{String(task.earned ?? "—")}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>

              <div className="card">
                <h3>Toorandmed</h3>
                <details>
                  <summary>Näita kogu tulemust JSON kujul</summary>
                  <pre
                    style={{
                      marginTop: 12,
                      whiteSpace: "pre-wrap",
                      wordBreak: "break-word",
                      fontSize: "0.9rem",
                    }}
                  >
                    {pretty(selectedResult)}
                  </pre>
                </details>
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
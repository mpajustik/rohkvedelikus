"use client";

import { useState } from "react";
import PressureSimulation from "@/components/simulation/PressureSimulation";

export default function StudentClientPage({
  joinCode,
}: {
  joinCode: string;
}) {
  const [studentName, setStudentName] = useState("");
  const [submitMessage, setSubmitMessage] = useState("");

  async function submitResult(payload: {
    score: number;
    maxScore: number;
    accuracy: number;
    solvedTasks: number;
    totalTasks: number;
    timeLeftSeconds: number;
    durationSeconds: number;
    answersJson: Record<string, unknown>;
    notesJson: Array<{ text: string; time?: string }>;
    taskOverviewJson: Array<Record<string, unknown>>;
  }) {
    if (!studentName.trim()) {
      setSubmitMessage("Palun sisesta enne nimi.");
      return;
    }

    const res = await fetch("/api/results", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        joinCode,
        studentName: studentName.trim(),
        ...payload,
      }),
    });

    const json = await res.json();

    if (!res.ok) {
      setSubmitMessage(json.error || "Tulemuse saatmine ebaõnnestus.");
      return;
    }

    setSubmitMessage("Tulemus saadeti õpetajale.");
  }

  return (
    <main className="grid">
      <section className="card">
        <h1>Õpilase vaade</h1>
        <p className="small">
          Liitumiskood: <span className="code">{joinCode}</span>
        </p>

        <div>
          <label className="label" htmlFor="studentName">
            Sinu nimi
          </label>
          <input
            id="studentName"
            className="input"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            placeholder="Sisesta oma nimi"
          />
        </div>

        {submitMessage ? (
          <p className="small" style={{ marginTop: 12 }}>
            {submitMessage}
          </p>
        ) : null}
      </section>

      <PressureSimulation joinCode={joinCode} onSubmitResult={submitResult} />
    </main>
  );
}
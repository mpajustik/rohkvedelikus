"use client";

import { useMemo, useState } from "react";

export default function PressureSimulation({
  onSubmitResult,
  joinCode,
}: {
  onSubmitResult: (payload: {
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
  }) => Promise<void>;
  joinCode: string;
}) {
  const [density, setDensity] = useState(1000);
  const [gravity, setGravity] = useState(9.8);
  const [depth, setDepth] = useState(2);
  const [studentAnswer, setStudentAnswer] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const correctPressure = useMemo(
    () => Math.round(density * gravity * depth),
    [density, gravity, depth]
  );

  async function handleSubmit() {
    const numericAnswer = Number(studentAnswer);
    const correct = Number.isFinite(numericAnswer) && Math.abs(numericAnswer - correctPressure) <= Math.max(correctPressure * 0.01, 1);
    const score = correct ? 1 : 0;

    setSaving(true);
    setMessage("");

    await onSubmitResult({
      score,
      maxScore: 1,
      accuracy: correct ? 100 : 0,
      solvedTasks: score,
      totalTasks: 1,
      timeLeftSeconds: 0,
      durationSeconds: 0,
      answersJson: {
        pressureAnswer: studentAnswer,
        joinCode,
        density,
        gravity,
        depth,
      },
      notesJson: [],
      taskOverviewJson: [
        {
          id: "pressure-1",
          prompt: "Leia rõhk valemiga p = ρgh",
          correct,
          correctPressure,
          studentAnswer,
        },
      ],
    });

    setSaving(false);
    setMessage(correct ? "Tulemus saadeti. Vastus oli õige." : "Tulemus saadeti. Vastus oli vale.");
  }

  return (
    <div className="grid">
      <div className="card">
        <h2>Lihtne starter-simulatsioon</h2>
        <p className="small">
          See on teadlikult minimaalne. Siia saad hiljem tõsta oma põhjaliku HTML simulatsiooni loogika.
        </p>

        <div className="grid">
          <div>
            <label className="label">Tihedus ρ (kg/m³)</label>
            <input className="input" type="number" value={density} onChange={(e) => setDensity(Number(e.target.value))} />
          </div>
          <div>
            <label className="label">Raskuskiirendus g (m/s²)</label>
            <input className="input" type="number" step="0.1" value={gravity} onChange={(e) => setGravity(Number(e.target.value))} />
          </div>
          <div>
            <label className="label">Sügavus h (m)</label>
            <input className="input" type="number" step="0.1" value={depth} onChange={(e) => setDepth(Number(e.target.value))} />
          </div>
        </div>

        <div className="card" style={{ marginTop: 16 }}>
          <div><strong>Valem:</strong> p = ρgh</div>
          <div className="small">Õige vastus selles hetkes: {correctPressure} Pa</div>
        </div>

        <div style={{ marginTop: 16 }}>
          <label className="label">Sinu vastus (Pa)</label>
          <input
            className="input"
            value={studentAnswer}
            onChange={(e) => setStudentAnswer(e.target.value)}
            placeholder="Sisesta vastus"
          />
        </div>

        <button className="button" style={{ marginTop: 16 }} onClick={handleSubmit} disabled={saving}>
          {saving ? "Saadan..." : "Saada tulemus"}
        </button>

        {message ? <p className="small" style={{ marginTop: 12 }}>{message}</p> : null}
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import PressureSimulation from "@/components/simulation/PressureSimulation";

export default function StudentClientPage({
  joinCode,
}: {
  joinCode: string;
}) {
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
    const studentName =
      typeof payload.answersJson.studentName === "string"
        ? payload.answersJson.studentName
        : "";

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
        studentName,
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
      {submitMessage ? (
        <section className="card">
          <p className="small">{submitMessage}</p>
        </section>
      ) : null}

      <PressureSimulation joinCode={joinCode} onSubmitResult={submitResult} />
    </main>
  );
}
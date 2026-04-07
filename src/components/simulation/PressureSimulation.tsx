"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type NoteItem = {
  text: string;
  time?: string;
};

type TaskItem = {
  id: string;
  title: string;
  prompt: string;
  explanation: string;
  points: number;
  kind: "number" | "choice";
  answer: number | string;
  attempts: number;
  earned: number;
  checked: boolean;
  solved: boolean;
  userVal: string;
  lastMessage: string;
  lastMessageClass: "" | "ok" | "bad" | "warnBox";
};

type SubmitPayload = {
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
};

const STORAGE_DISABLED_NOTE =
  "Selles serveriversioonis ei kasutata enam localStorage eksport/import loogikat. Tulemus saadetakse õpetajale serverisse.";

const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));

const rand = (min: number, max: number, step = 1) => {
  const n = Math.round((max - min) / step);
  return min + Math.floor(Math.random() * (n + 1)) * step;
};

const fmtTime = (seconds: number) =>
  `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(
    seconds % 60
  ).padStart(2, "0")}`;

const closeEnough = (u: number, e: number) =>
  Number.isFinite(u) && Math.abs(u - e) <= Math.max(Math.abs(e) * 0.01, 1);

const attemptMultiplier = (a: number) =>
  a <= 1 ? 1 : a === 2 ? 0.7 : a === 3 ? 0.4 : 0.2;

function getContainerGeometry(shapeName: string) {
  if (shapeName === "wideTop") {
    return {
      topY: 80,
      bottomY: 450,
      topLeftX: 120,
      topRightX: 420,
      bottomLeftX: 190,
      bottomRightX: 350,
    };
  }

  if (shapeName === "wideBottom") {
    return {
      topY: 80,
      bottomY: 450,
      topLeftX: 190,
      topRightX: 350,
      bottomLeftX: 110,
      bottomRightX: 430,
    };
  }

  if (shapeName === "tube") {
    return {
      topY: 80,
      bottomY: 450,
      topLeftX: 215,
      topRightX: 325,
      bottomLeftX: 215,
      bottomRightX: 325,
    };
  }

  return {
    topY: 80,
    bottomY: 450,
    topLeftX: 160,
    topRightX: 380,
    bottomLeftX: 150,
    bottomRightX: 390,
  };
}

function xOnSideAtY(
  xTop: number,
  xBottom: number,
  y: number,
  topY: number,
  bottomY: number
) {
  return xTop + (xBottom - xTop) * ((y - topY) / (bottomY - topY));
}

function buildFreshTasks(): TaskItem[] {
  const d1 = rand(700, 1400, 10);
  const h1 = rand(1, 8, 0.5);
  const h2a = rand(1, 4, 0.5);
  const h2b = h2a * 2;
  const d3 = rand(800, 1300, 10);
  const d4 = d3 + rand(100, 500, 10);
  const sameH = rand(2, 7, 0.5);
  const hMoon = rand(2, 6, 0.5);
  const hShape = rand(1.5, 6, 0.5);
  const pA = 1000 * 9.8 * rand(2, 4, 0.5);
  const pB = 1000 * 9.8 * rand(5, 8, 0.5);

  return [
    {
      id: "t1",
      title: "Ülesanne 1. Arvuta rõhk",
      points: 2,
      kind: "number",
      answer: d1 * h1 * 9.8,
      explanation: `p = ρgh = ${d1} · 9.8 · ${h1.toFixed(1)}.`,
      prompt: `Vedeliku tihedus on ${d1} kg/m³, sügavus on ${h1.toFixed(
        1
      )} m ja raskuskiirendus 9.8 m/s². Leia rõhk paskalites.`,
      attempts: 0,
      earned: 0,
      checked: false,
      solved: false,
      userVal: "",
      lastMessage: "",
      lastMessageClass: "",
    },
    {
      id: "t2",
      title: "Ülesanne 2. Võrdle rõhku",
      points: 1,
      kind: "number",
      answer: h2b / h2a,
      explanation:
        "Kui sügavus kahekordistub ja muu ei muutu, siis rõhk kahekordistub.",
      prompt: `Sama vedeliku korral on sügavused ${h2a.toFixed(
        1
      )} m ja ${h2b.toFixed(
        1
      )} m. Mitu korda on suurem rõhk sügavamal?`,
      attempts: 0,
      earned: 0,
      checked: false,
      solved: false,
      userVal: "",
      lastMessage: "",
      lastMessageClass: "",
    },
    {
      id: "t3",
      title: "Ülesanne 3. Mõtle põhjusega",
      points: 1,
      kind: "choice",
      answer: "B",
      explanation:
        "Suurema tihedusega vedelikus on samal sügavusel suurem rõhk.",
      prompt: `Sügavus on mõlemas anumas sama: ${sameH.toFixed(
        1
      )} m. Vedelik A tihedus on ${d3} kg/m³ ja vedelik B tihedus on ${d4} kg/m³. Kummas on rõhk suurem?`,
      attempts: 0,
      earned: 0,
      checked: false,
      solved: false,
      userVal: "",
      lastMessage: "",
      lastMessageClass: "",
    },
    {
      id: "t4",
      title: "Ülesanne 4. Kuul või Maal?",
      points: 2,
      kind: "number",
      answer: 1000 * 1.6 * hMoon,
      explanation: `Kuul on g = 1.6 m/s², seega p = 1000 · 1.6 · ${hMoon.toFixed(
        1
      )}.`,
      prompt: `Vees sügavusel ${hMoon.toFixed(
        1
      )} m on vedeliku tihedus 1000 kg/m³. Leia rõhk, kui raskuskiirendus on 1.6 m/s².`,
      attempts: 0,
      earned: 0,
      checked: false,
      solved: false,
      userVal: "",
      lastMessage: "",
      lastMessageClass: "",
    },
    {
      id: "t5",
      title: "Ülesanne 5. Kas kuju mõjutab?",
      points: 2,
      kind: "number",
      answer: 1000 * 9.8 * hShape,
      explanation: "Anuma kuju ei loe. Olulised on ainult ρ, g ja h.",
      prompt: `Anuma kuju muutub, kuid anumas on vesi, sügavus on ${hShape.toFixed(
        1
      )} m ja g = 9.8 m/s². Leia rõhk samal sügavusel.`,
      attempts: 0,
      earned: 0,
      checked: false,
      solved: false,
      userVal: "",
      lastMessage: "",
      lastMessageClass: "",
    },
    {
      id: "t6",
      title: "Ülesanne 6. Vali suurem rõhk",
      points: 2,
      kind: "choice",
      answer: "B",
      explanation:
        "Suurem sügavus annab suurema rõhu, kui vedelik ja g on samad.",
      prompt: `Variant A rõhk on ${Math.round(
        pA
      )} Pa ja variant B rõhk on ${Math.round(
        pB
      )} Pa. Kumb on suurem?`,
      attempts: 0,
      earned: 0,
      checked: false,
      solved: false,
      userVal: "",
      lastMessage: "",
      lastMessageClass: "",
    },
  ];
}

export default function PressureSimulation({
  onSubmitResult,
  joinCode,
}: {
  onSubmitResult: (payload: SubmitPayload) => Promise<void>;
  joinCode: string;
}) {
  const [studentName, setStudentName] = useState("");
  const [preset, setPreset] = useState("1000");
  const [density, setDensity] = useState(1000);
  const [depth, setDepth] = useState(2);
  const [gravity, setGravity] = useState(9.8);
  const [shape, setShape] = useState("normal");

  const [notes, setNotes] = useState<NoteItem[]>([]);
  const [noteInput, setNoteInput] = useState("");

  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [tasksReady, setTasksReady] = useState(false);

  const [bonusPoints, setBonusPoints] = useState(0);
  const [roundFinished, setRoundFinished] = useState(false);
  const [totalAttempts, setTotalAttempts] = useState(0);

  const [timerPreset, setTimerPreset] = useState(900);
  const [timerSeconds, setTimerSeconds] = useState(900);
  const [timerRunning, setTimerRunning] = useState(false);

  const [submitMessage, setSubmitMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const startRef = useRef<number>(Date.now());

  useEffect(() => {
    if (!tasksReady) {
      setTasks(buildFreshTasks());
      setTasksReady(true);
    }
  }, [tasksReady]);

  const pressure = useMemo(() => density * gravity * depth, [density, gravity, depth]);

  const maxScore = useMemo(
    () => tasks.reduce((s, t) => s + t.points, 0) + 2,
    [tasks]
  );

  const baseScore = useMemo(
    () => tasks.reduce((s, t) => s + (t.earned || 0), 0),
    [tasks]
  );

  const finalScore = baseScore + bonusPoints;

  const solvedTasks = useMemo(() => tasks.filter((t) => t.solved).length, [tasks]);
  const totalTasks = tasks.length;

  const accuracy =
    totalAttempts === 0 ? 0 : Math.round((solvedTasks / totalAttempts) * 100);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (timerRunning && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => {
          if (prev <= 1) {
            setTimerRunning(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timerRunning, timerSeconds]);

  useEffect(() => {
    if (
      tasksReady &&
      tasks.length &&
      tasks.every((t) => t.solved) &&
      bonusPoints === 0 &&
      timerSeconds > 0
    ) {
      setBonusPoints(timerSeconds >= 300 ? 2 : 1);
    }
  }, [tasksReady, tasks, bonusPoints, timerSeconds]);

  function handlePresetChange(value: string) {
    setPreset(value);
    if (value !== "custom") {
      setDensity(Number(value));
    }
  }

  function handleDensityChange(value: number) {
    setDensity(value);
    const map: Record<number, string> = {
      1000: "1000",
      920: "920",
      1260: "1260",
      13600: "13600",
    };
    setPreset(map[value] ?? "custom");
  }

  function checkTask(taskId: string, rawValue: string) {
    if (roundFinished) return;

    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;

        const nextAttempts = t.attempts + 1;
        const correct =
          t.kind === "choice"
            ? rawValue === t.answer
            : closeEnough(Number(rawValue), Number(t.answer));

        if (correct) {
          const earned =
            Math.round(t.points * attemptMultiplier(nextAttempts) * 10) / 10;

          return {
            ...t,
            attempts: nextAttempts,
            checked: true,
            solved: true,
            earned,
            userVal: rawValue,
            lastMessageClass: "ok",
            lastMessage: `Õige. ${t.explanation} Selle ülesande punktid: ${earned}/${t.points}.`,
          };
        }

        return {
          ...t,
          attempts: nextAttempts,
          checked: true,
          userVal: rawValue,
          lastMessageClass: "bad",
          lastMessage: `Veel mitte õige. ${t.explanation} Vihje: kontrolli, millest rõhk tegelikult sõltub.`,
        };
      })
    );

    setTotalAttempts((prev) => prev + 1);
  }

  function resetSimulationControls() {
    setPreset("1000");
    setDensity(1000);
    setDepth(2);
    setGravity(9.8);
    setShape("normal");
  }

  function newTaskSet() {
    setTasks(buildFreshTasks());
    setTotalAttempts(0);
    setBonusPoints(0);
    setRoundFinished(false);
    startRef.current = Date.now();
  }

  function showAnswers() {
    setTasks((prev) =>
      prev.map((t) => ({
        ...t,
        userVal: String(t.answer),
        lastMessageClass: "warnBox",
        lastMessage: `Vastus: ${
          typeof t.answer === "number" ? Math.round(t.answer) : t.answer
        }. ${t.explanation}`,
      }))
    );
  }

  function addNote() {
    if (!noteInput.trim()) return;
    setNotes((prev) => [
      { text: noteInput.trim(), time: new Date().toLocaleString("et-EE") },
      ...prev,
    ]);
    setNoteInput("");
  }

  async function handleSubmit() {
    if (!studentName.trim()) {
      setSubmitMessage("Palun sisesta enne oma nimi.");
      return;
    }

    setSaving(true);
    setSubmitMessage("");

    try {
      const durationSeconds = Math.round((Date.now() - startRef.current) / 1000);

      await onSubmitResult({
        score: finalScore,
        maxScore,
        accuracy,
        solvedTasks,
        totalTasks,
        timeLeftSeconds: timerSeconds,
        durationSeconds,
        answersJson: {
          joinCode,
          studentName,
          preset,
          density,
          depth,
          gravity,
          shape,
          pressure: Math.round(pressure),
        },
        notesJson: notes,
        taskOverviewJson: tasks.map((t) => ({
          id: t.id,
          title: t.title,
          prompt: t.prompt,
          answer: t.answer,
          userVal: t.userVal,
          attempts: t.attempts,
          earned: t.earned,
          solved: t.solved,
        })),
      });

      setSubmitMessage("Tulemus saadeti õpetajale.");
    } catch (error) {
      console.error(error);
      setSubmitMessage("Tulemuse saatmine ebaõnnestus.");
    } finally {
      setSaving(false);
    }
  }

  if (!tasksReady) {
    return (
      <div className="card">
        <h2>Laen simulatsiooni...</h2>
        <p className="small">Ülesanded valmistatakse ette.</p>
      </div>
    );
  }

  const g = getContainerGeometry(shape);
  const totalH = g.bottomY - g.topY - 12;
  const waterLevelY = g.topY;
  const sensorY = g.topY + clamp((depth / 10) * totalH, 0, totalH);
  const leftSurface = xOnSideAtY(
    g.topLeftX,
    g.bottomLeftX,
    waterLevelY,
    g.topY,
    g.bottomY
  );
  const rightSurface = xOnSideAtY(
    g.topRightX,
    g.bottomRightX,
    waterLevelY,
    g.topY,
    g.bottomY
  );
  const leftSensor = xOnSideAtY(
    g.topLeftX,
    g.bottomLeftX,
    sensorY,
    g.topY,
    g.bottomY
  );
  const rightSensor = xOnSideAtY(
    g.topRightX,
    g.bottomRightX,
    sensorY,
    g.topY,
    g.bottomY
  );
  const sensorX = (leftSensor + rightSensor) / 2;

  const waterPath = `M ${leftSurface} ${waterLevelY} L ${g.topLeftX} ${g.topY} L ${
    g.bottomLeftX
  } ${g.bottomY} L ${g.bottomRightX} ${g.bottomY} L ${g.topRightX} ${
    g.topY
  } L ${rightSurface} ${waterLevelY} Z`;

  const containerPath = `M ${g.topLeftX} ${g.topY} L ${g.bottomLeftX} ${
    g.bottomY
  } L ${g.bottomRightX} ${g.bottomY} L ${g.topRightX} ${g.topY}`;

  const issueList = [
    tasks.some((t) => t.id === "t5" && t.checked && !t.solved)
      ? "anuma kuju mõju"
      : null,
    tasks.some((t) => t.id === "t2" && t.checked && !t.solved)
      ? "rõhu sõltuvus sügavusest"
      : null,
    tasks.some((t) => t.id === "t3" && t.checked && !t.solved)
      ? "tiheduse mõju"
      : null,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="grid-3">
      <section className="grid">
        <div className="card">
          <h2>1. Muuda tingimusi</h2>
          <div className="card" style={{ background: "#eef4ff" }}>
            <strong>Rõhk vedelikus: p = ρ · g · h</strong>
          </div>

          <div>
            <label className="label">Õpilase nimi</label>
            <input
              className="input"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              placeholder="Sisesta nimi"
            />
          </div>

          <div>
            <label className="label">Vali vedelik</label>
            <select
              className="select"
              value={preset}
              onChange={(e) => handlePresetChange(e.target.value)}
            >
              <option value="1000">Vesi (1000 kg/m³)</option>
              <option value="920">Õli (920 kg/m³)</option>
              <option value="1260">Glütseriin (1260 kg/m³)</option>
              <option value="13600">Elavhõbe (13600 kg/m³)</option>
              <option value="custom">Muu / käsitsi</option>
            </select>
          </div>

          <div>
            <label className="label">Vedeliku tihedus ρ (kg/m³): {density}</label>
            <input
              type="range"
              min={100}
              max={14000}
              step={10}
              value={density}
              onChange={(e) => handleDensityChange(Number(e.target.value))}
            />
          </div>

          <div>
            <label className="label">Sügavus h (m): {depth.toFixed(1)}</label>
            <input
              type="range"
              min={0}
              max={10}
              step={0.1}
              value={depth}
              onChange={(e) => setDepth(Number(e.target.value))}
            />
          </div>

          <div>
            <label className="label">
              Raskuskiirendus g (m/s²): {gravity.toFixed(1)}
            </label>
            <input
              type="range"
              min={1.6}
              max={24.8}
              step={0.1}
              value={gravity}
              onChange={(e) => setGravity(Number(e.target.value))}
            />
          </div>

          <div>
            <label className="label">Anuma kuju</label>
            <select
              className="select"
              value={shape}
              onChange={(e) => setShape(e.target.value)}
            >
              <option value="normal">Tavaline anum</option>
              <option value="wideTop">Ülevalt laiem anum</option>
              <option value="wideBottom">Alt laiem anum</option>
              <option value="tube">Kitsas toru</option>
            </select>
          </div>

          <div className="row">
            <button className="button" onClick={() => setGravity(9.8)}>
              Sea Maa tingimused
            </button>
            <button className="button secondary" onClick={resetSimulationControls}>
              Lähtesta seaded
            </button>
          </div>
        </div>

        <div className="card">
          <h2>2. Punktid ja taimer</h2>

          <div className="grid-2">
            <div className="card">
              <div className="small">Punktid</div>
              <div className="kpi">{finalScore}</div>
            </div>
            <div className="card">
              <div className="small">Maksimum</div>
              <div className="kpi">{maxScore}</div>
            </div>
            <div className="card">
              <div className="small">Täpsus</div>
              <div className="kpi">{accuracy}%</div>
            </div>
            <div className="card">
              <div className="small">Boonus</div>
              <div className="kpi">{bonusPoints}</div>
            </div>
          </div>

          <div style={{ marginTop: 12 }}>
            <div className="small">Aeg jäänud</div>
            <div className="kpi">{fmtTime(timerSeconds)}</div>
          </div>

          <div className="row" style={{ marginTop: 12 }}>
            <button className="button" onClick={() => setTimerRunning(true)}>
              Käivita
            </button>
            <button className="button secondary" onClick={() => setTimerRunning(false)}>
              Paus
            </button>
            <button
              className="button ghost"
              onClick={() => {
                setTimerRunning(false);
                setTimerSeconds(timerPreset);
              }}
            >
              Nulli taimer
            </button>
          </div>

          <div style={{ marginTop: 12 }}>
            <label className="label">Taimeri eelseadistus</label>
            <select
              className="select"
              value={timerPreset}
              onChange={(e) => {
                const v = Number(e.target.value);
                setTimerPreset(v);
                setTimerSeconds(v);
              }}
            >
              <option value={300}>5 min</option>
              <option value={600}>10 min</option>
              <option value={900}>15 min</option>
              <option value={1200}>20 min</option>
              <option value={2700}>45 min</option>
            </select>
          </div>

          <p className="small" style={{ marginTop: 12 }}>
            {STORAGE_DISABLED_NOTE}
          </p>
        </div>
      </section>

      <section className="grid">
        <div className="card">
          <h2>Simulatsioon</h2>

          <svg viewBox="0 0 760 520" aria-label="vedeliku rõhu simulatsioon">
            <defs>
              <linearGradient id="waterGrad" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#bfe2ff" />
                <stop offset="100%" stopColor="#6db3ff" />
              </linearGradient>
              <marker
                id="arrowHead"
                markerWidth="10"
                markerHeight="8"
                refX="9"
                refY="4"
                orient="auto"
              >
                <polygon points="0,0 10,4 0,8" fill="#1d4ed8" />
              </marker>
            </defs>

            <path
              d={containerPath}
              fill="none"
              stroke="#234"
              strokeWidth="5"
              strokeLinejoin="round"
            />
            <path d={waterPath} fill="url(#waterGrad)" opacity="0.9" />

            <line
              x1={leftSurface}
              y1={waterLevelY}
              x2={rightSurface}
              y2={waterLevelY}
              stroke="#0f766e"
              strokeWidth="3"
              strokeDasharray="8 6"
            />

            <text
              x={rightSurface + 14}
              y={waterLevelY + 5}
              fill="#0f766e"
              fontSize="18"
              fontWeight="700"
            >
              Vedeliku pind
            </text>

            <line
              x1={520}
              y1={waterLevelY}
              x2={520}
              y2={sensorY}
              stroke="#111827"
              strokeWidth="3"
            />
            <line
              x1={505}
              y1={waterLevelY}
              x2={535}
              y2={waterLevelY}
              stroke="#111827"
              strokeWidth="3"
            />
            <line
              x1={505}
              y1={sensorY}
              x2={535}
              y2={sensorY}
              stroke="#111827"
              strokeWidth="3"
            />

            <text
              x={542}
              y={(waterLevelY + sensorY) / 2 + 5}
              fill="#111827"
              fontSize="18"
              fontWeight="700"
            >
              h = {depth.toFixed(1)} m
            </text>

            <circle cx={sensorX} cy={sensorY} r="10" fill="#dc2626" />
            <text
              x={sensorX + 14}
              y={sensorY + 5}
              fill="#991b1b"
              fontSize="18"
              fontWeight="700"
            >
              Mõõtekoht
            </text>

            <line
              x1={sensorX}
              y1={sensorY - 5}
              x2={sensorX}
              y2={sensorY + 70}
              stroke="#1d4ed8"
              strokeWidth="4"
              markerEnd="url(#arrowHead)"
            />
            <line
              x1={sensorX - 4}
              y1={sensorY}
              x2={sensorX + 60}
              y2={sensorY}
              stroke="#1d4ed8"
              strokeWidth="4"
              markerEnd="url(#arrowHead)"
            />
            <line
              x1={sensorX + 4}
              y1={sensorY}
              x2={sensorX - 60}
              y2={sensorY}
              stroke="#1d4ed8"
              strokeWidth="4"
              markerEnd="url(#arrowHead)"
            />
          </svg>
        </div>

        <div className="card">
          <h2>Tulemused ja tõlgendus</h2>

          <div className="grid-2">
            <div className="card">
              <div className="small">Rõhk p</div>
              <div className="kpi">{Math.round(pressure)} Pa</div>
            </div>
            <div className="card">
              <div className="small">Rõhk kilopaskalites</div>
              <div className="kpi">{(pressure / 1000).toFixed(1)} kPa</div>
            </div>
            <div className="card">
              <div className="small">Võrdlus veega</div>
              <div className="kpi">{(density / 1000).toFixed(2)}×</div>
            </div>
            <div className="card">
              <div className="small">Võrdlus Kuuga</div>
              <div className="kpi">{(gravity / 1.62).toFixed(2)}×</div>
            </div>
          </div>

          <div className="card" style={{ marginTop: 12 }}>
            <div className="small">
              p = ρ · g · h = {density.toLocaleString("et-EE")} ·{" "}
              {gravity.toFixed(1)} · {depth.toFixed(1)} ={" "}
              {Math.round(pressure).toLocaleString("et-EE")} Pa
            </div>
          </div>
        </div>

        <div className="card">
          <h2>Õpilase uurimispäevik</h2>

          <label className="label">Kirjuta oma tähelepanek</label>
          <textarea
            className="textarea"
            value={noteInput}
            onChange={(e) => setNoteInput(e.target.value)}
            placeholder="Näiteks: kui sügavus kahekordistus, siis rõhk kahekordistus..."
          />

          <div className="row" style={{ marginTop: 12 }}>
            <button className="button" onClick={addNote}>
              Salvesta märkus
            </button>
            <button className="button ghost" onClick={() => setNotes([])}>
              Tühjenda märkused
            </button>
          </div>

          <div className="grid" style={{ marginTop: 12 }}>
            {!notes.length ? (
              <p className="small">Märkusi ei ole veel salvestatud.</p>
            ) : (
              notes.map((n, i) => (
                <div className="card" key={`${n.time}-${i}`}>
                  <strong>{i + 1}.</strong> {n.text}
                  <div className="small">{n.time}</div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      <section className="grid">
        <div className="card">
          <h2>Automaatkontrolliga ülesanded</h2>
          <p className="small">
            Õigel esimesel katsel täispunktid, teisel katsel 70%, kolmandal 40%,
            hiljem 20%.
          </p>

          {tasks.map((t) => (
            <TaskCard key={t.id} task={t} onCheck={checkTask} />
          ))}

          <div className="row" style={{ marginTop: 10 }}>
            <button className="button" onClick={newTaskSet}>
              Loo uued ülesanded
            </button>
            <button className="button ghost" onClick={showAnswers}>
              Näita vastuseid
            </button>
            <button
              className="button secondary"
              onClick={() => {
                setRoundFinished(true);
                setTimerRunning(false);
              }}
            >
              Lõpeta voor
            </button>
          </div>
        </div>

        <div className="card">
          <h2>Õpetajale saadetav kokkuvõte</h2>

          <div className="grid-2">
            <div className="card">
              <div className="small">Õpilane</div>
              <div className="kpi" style={{ fontSize: "1.1rem" }}>
                {studentName || "-"}
              </div>
            </div>
            <div className="card">
              <div className="small">Tulemus</div>
              <div className="kpi" style={{ fontSize: "1.1rem" }}>
                {finalScore} / {maxScore}
              </div>
            </div>
            <div className="card">
              <div className="small">Lahendatud</div>
              <div className="kpi" style={{ fontSize: "1.1rem" }}>
                {solvedTasks}/{totalTasks}
              </div>
            </div>
            <div className="card">
              <div className="small">Aeg jäänud</div>
              <div className="kpi" style={{ fontSize: "1.1rem" }}>
                {fmtTime(timerSeconds)}
              </div>
            </div>
          </div>

          <div className="card" style={{ marginTop: 12 }}>
            <div className="small">
              Võimalikud raskuskohad:{" "}
              {issueList || "suuremaid korduvaid raskusi ei paista"}
            </div>
          </div>

          <div className="row" style={{ marginTop: 16 }}>
            <button className="button" onClick={handleSubmit} disabled={saving}>
              {saving ? "Saadan..." : "Saada tulemus õpetajale"}
            </button>
          </div>

          {submitMessage ? (
            <p className="small" style={{ marginTop: 12 }}>
              {submitMessage}
            </p>
          ) : null}
        </div>
      </section>
    </div>
  );
}

function TaskCard({
  task,
  onCheck,
}: {
  task: TaskItem;
  onCheck: (taskId: string, rawValue: string) => void;
}) {
  const [value, setValue] = useState(task.userVal || "");

  useEffect(() => {
    setValue(task.userVal || "");
  }, [task.userVal]);

  const borderColor =
    task.lastMessageClass === "ok"
      ? "#a7f3d0"
      : task.lastMessageClass === "bad"
      ? "#fecaca"
      : "#fed7aa";

  const background =
    task.lastMessageClass === "ok"
      ? "#ecfdf3"
      : task.lastMessageClass === "bad"
      ? "#fef2f2"
      : "#fff7ed";

  return (
    <div className="card" style={{ marginBottom: 12 }}>
      <h3>{task.title}</h3>
      <p className="small">{task.prompt}</p>

      <div className="row">
        <div style={{ flex: 1 }}>
          <label className="label">
            {task.kind === "choice" ? "Vali vastus" : "Sinu vastus"}
          </label>

          {task.kind === "choice" ? (
            <select
              className="select"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              disabled={task.solved}
            >
              <option value="">-- vali --</option>
              <option value="A">A</option>
              <option value="B">B</option>
              <option value="V">Võrdsed</option>
            </select>
          ) : (
            <input
              className="input"
              type="number"
              step="0.1"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              disabled={task.solved}
            />
          )}
        </div>

        <button
          className="button"
          onClick={() => onCheck(task.id, value)}
          disabled={task.solved}
        >
          Kontrolli
        </button>
      </div>

      {task.lastMessage ? (
        <div
          className="card"
          style={{
            marginTop: 12,
            borderColor,
            background,
          }}
        >
          <div className="small">{task.lastMessage}</div>
        </div>
      ) : null}
    </div>
  );
}
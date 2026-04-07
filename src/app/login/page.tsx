"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase-browser";

type Mode = "login" | "signup";

export default function LoginPage() {
  const router = useRouter();

  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const supabase = createClient();

      if (mode === "signup") {
        const redirectTo =
          typeof window !== "undefined"
            ? `${window.location.origin}/teacher`
            : undefined;

        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: redirectTo,
            data: {
              full_name: fullName.trim(),
            },
          },
        });

        console.log("signUp data:", data);
        console.log("signUp error:", error);

        if (error) {
          setMessage("Viga: " + error.message);
          setLoading(false);
          return;
        }

        if (data.session) {
          setMessage("Konto loodud ja sisse logitud.");
          router.push("/teacher");
          router.refresh();
          return;
        }

        setMessage(
          "Konto loodi. Kontrolli oma e-posti ja kinnita konto, kui kinnituskiri saadeti."
        );
        setLoading(false);
        return;
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      console.log("signInWithPassword data:", data);
      console.log("signInWithPassword error:", error);

      if (error) {
        setMessage("Viga: " + error.message);
        setLoading(false);
        return;
      }

      setMessage("Sisselogimine õnnestus.");
      router.push("/teacher");
      router.refresh();
    } catch (err) {
      console.error("Auth error:", err);
      setMessage("Tekkis ootamatu viga.");
      setLoading(false);
    }
  }

  return (
    <main className="grid" style={{ maxWidth: 560 }}>
      <div className="card">
        <h1>{mode === "login" ? "Õpetaja sisselogimine" : "Õpetaja konto loomine"}</h1>

        <p className="small">
          {mode === "login"
            ? "Logi sisse e-posti ja parooliga."
            : "Loo uus õpetaja konto e-posti ja parooliga."}
        </p>

        <div className="row" style={{ marginBottom: 16 }}>
          <button
            type="button"
            className={`button ${mode === "login" ? "" : "ghost"}`}
            onClick={() => {
              setMode("login");
              setMessage("");
            }}
          >
            Logi sisse
          </button>

          <button
            type="button"
            className={`button ${mode === "signup" ? "" : "ghost"}`}
            onClick={() => {
              setMode("signup");
              setMessage("");
            }}
          >
            Registreeri
          </button>
        </div>

        <form onSubmit={handleSubmit} className="grid">
          {mode === "signup" ? (
            <div>
              <label className="label" htmlFor="fullName">
                Nimi
              </label>
              <input
                className="input"
                id="fullName"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Sinu nimi"
              />
            </div>
          ) : null}

          <div>
            <label className="label" htmlFor="email">
              E-post
            </label>
            <input
              className="input"
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nimi@kool.ee"
            />
          </div>

          <div>
            <label className="label" htmlFor="password">
              Parool
            </label>
            <input
              className="input"
              id="password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Vähemalt 6 märki"
            />
          </div>

          <button className="button" type="submit" disabled={loading}>
            {loading
              ? "Palun oota..."
              : mode === "login"
              ? "Logi sisse"
              : "Loo konto"}
          </button>
        </form>

        {message ? (
          <p className="small" style={{ marginTop: 12 }}>
            {message}
          </p>
        ) : null}
      </div>
    </main>
  );
}
"use client";
import { useState } from "react";
import { LockKeyhole } from "lucide-react";
export default function AdminLoginForm() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        username: form.get("username"),
        password: form.get("password"),
      }),
    });
    const data = (await response.json()) as { error?: string };
    setBusy(false);
    if (response.ok) window.location.href = "/admin";
    else setError(data.error || "లాగిన్ కాలేదు.");
  }
  return (
    <main className="login-page">
      <form className="login-card" onSubmit={submit}>
        <div className="login-icon">
          <LockKeyhole />
        </div>
        <p className="eyebrow">SRK యజమాని</p>
        <h1>లాగిన్</h1>
        <p>బిల్లులు మరియు ఆర్డర్లు చూడటానికి మీ వివరాలు నమోదు చేయండి.</p>
        <label>
          వినియోగదారు పేరు
          <input name="username" autoComplete="username" required autoFocus />
        </label>
        <label>
          పాస్‌వర్డ్
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
        </label>
        {error && (
          <div className="login-error" role="alert">
            {error}
          </div>
        )}
        <button className="primary wide" disabled={busy}>
          {busy ? "తనిఖీ చేస్తున్నాము…" : "లాగిన్ చేయండి"}
        </button>
        <a href="/">కేటలాగ్‌కు తిరిగి వెళ్లండి</a>
      </form>
    </main>
  );
}

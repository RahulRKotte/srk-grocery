"use client";

import { FormEvent, useEffect, useState } from "react";
import { ArrowLeft, KeyRound, LogOut, ShieldCheck, UserPlus } from "lucide-react";

type AdminUser = { id: string; username: string; active: boolean; createdAt: string; updatedAt: string };

export default function AdminManager() {
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [editing, setEditing] = useState<AdminUser | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function load() {
    const response = await fetch("/api/admin/admins", { cache: "no-store" });
    if (response.status === 401) return (window.location.href = "/admin/login");
    setAdmins(response.ok ? await response.json() : []);
  }
  useEffect(() => { load(); }, []);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setBusy(true);
    setMessage("");
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 20000);
    try {
      const form = new FormData(formElement);
      const password = String(form.get("password") || "");
      const payload = { username: String(form.get("username") || "").trim(), ...(password ? { password } : {}) };
      const response = await fetch(editing ? `/api/admin/admins/${editing.id}` : "/api/admin/admins", { method: editing ? "PATCH" : "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload), signal: controller.signal });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) throw new Error(data.error || `Server error (${response.status})`);
      setMessage(editing ? "అడ్మిన్ మార్పులు సేవ్ అయ్యాయి / Administrator updated" : "కొత్త అడ్మిన్ సృష్టించబడింది / Administrator created");
      setEditing(null);
      formElement.reset();
      await load();
    } catch (error) {
      setMessage(error instanceof DOMException && error.name === "AbortError" ? "The request timed out. Please try again." : error instanceof Error ? error.message : "Could not save administrator.");
    } finally {
      window.clearTimeout(timeout);
      setBusy(false);
    }
  }

  async function toggle(admin: AdminUser) {
    setMessage("");
    const response = await fetch(`/api/admin/admins/${admin.id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ active: !admin.active }) });
    const data = (await response.json()) as { error?: string };
    if (!response.ok) return setMessage(data.error || "Could not update administrator.");
    await load();
  }

  return (
    <main className="admin admin-users-page">
      <header>
        <a href="/admin/products"><ArrowLeft /> సరుకులు / Products</a>
        <div><p className="eyebrow">SRK యజమాని డెస్క్</p><h1>అడ్మిన్లు / Administrators</h1></div>
        <div className="admin-session-actions"><form method="post" action="/api/admin/logout"><button type="submit"><LogOut /> లాగ్ అవుట్</button></form></div>
      </header>
      {message && <div className="admin-message">{message}</div>}
      <div className="admin-users-layout">
        <section className="admin-users-list">
          <div className="admin-users-heading"><div><ShieldCheck /><span><b>{admins.length} administrators</b><small>{admins.filter((admin) => admin.active).length} active</small></span></div><button className="primary" onClick={() => setEditing(null)}><UserPlus /> కొత్త అడ్మిన్ / Add</button></div>
          {admins.map((admin) => (
            <article key={admin.id} className={!admin.active ? "inactive" : ""}>
              <div className="admin-avatar">{admin.username.slice(0, 1).toUpperCase()}</div>
              <div className="grow"><h2>{admin.username}</h2><p>{admin.active ? "యాక్టివ్ / Active" : "నిలిపివేయబడింది / Disabled"}</p><small>Created {new Date(admin.createdAt).toLocaleDateString("en-IN")}</small></div>
              <button onClick={() => setEditing(admin)}><KeyRound /> Edit / Password</button>
              <button onClick={() => toggle(admin)}>{admin.active ? "Disable" : "Enable"}</button>
            </article>
          ))}
        </section>
        <aside className="admin-user-editor">
          <h2>{editing ? "అడ్మిన్ మార్చండి / Edit administrator" : "కొత్త అడ్మిన్ / New administrator"}</h2>
          <p>ప్రతి వ్యక్తికి వేరే username ఇవ్వండి. / Give every person a separate username.</p>
          <form key={editing?.id ?? "new"} onSubmit={save}>
            <label>Username<input name="username" minLength={3} maxLength={100} required defaultValue={editing?.username ?? ""} autoComplete="off" /></label>
            <label>{editing ? "New password (leave blank to keep current)" : "Password"}<input name="password" type="password" minLength={12} required={!editing} autoComplete="new-password" /></label>
            <small>కనీసం 12 అక్షరాలు / Minimum 12 characters</small>
            <button className="primary" disabled={busy}>{busy ? "Saving…" : editing ? "Save changes" : "Create administrator"}</button>
            {editing && <button type="button" onClick={() => setEditing(null)}>Cancel</button>}
          </form>
        </aside>
      </div>
    </main>
  );
}

"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY));

  async function signIn(event: React.FormEvent) {
    event.preventDefault(); setError(""); setMessage(""); setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      const next = new URLSearchParams(window.location.search).get("next");
      window.location.assign(next && next.startsWith("/") && !next.startsWith("//") ? next : "/");
    } catch (e) { setError(e instanceof Error ? e.message : "Could not sign in."); }
    finally { setLoading(false); }
  }

  async function signUp() {
    setError(""); setMessage(""); setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin + "/auth/callback" } });
      if (error) throw error;
      setMessage("Check your email to confirm your account, then sign in.");
    } catch (e) { setError(e instanceof Error ? e.message : "Could not create account."); }
    finally { setLoading(false); }
  }

  return <main className="auth-shell"><form className="auth-card" onSubmit={signIn}>
    <div className="brand auth-brand"><div className="brand-mark">M</div><div><b>Markaz</b><small>AUTOMATION</small></div></div>
    <div className="eyebrow">YOUR RESELLER WORKSPACE</div><h1>Welcome back</h1><p>Sign in to manage your products, customers and automations.</p>
    {!configured && <div className="auth-alert">Supabase is not configured yet. Add the project URL and publishable key to your deployment environment.</div>}
    <label>Email address<input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></label>
    <label>Password<input type="password" autoComplete="current-password" minLength={8} required value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 8 characters"/></label>
    {error && <div className="auth-error">{error}</div>}{message && <div className="auth-success">{message}</div>}
    <button className="primary-button auth-submit" disabled={!configured || loading}>{loading ? "Please wait…" : "Sign in"}</button>
    <button type="button" className="outline-button auth-submit" disabled={!configured || loading || !email || password.length<8} onClick={signUp}>Create new account</button>
    <small className="auth-foot">Use your own account. Your business data is isolated by database security policies.</small>
  </form></main>;
}

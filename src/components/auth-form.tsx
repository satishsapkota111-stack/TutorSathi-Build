"use client";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type Props = { mode: "signin" | "signup" };
export default function AuthForm({ mode }: Props) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const isSignup = mode === "signup";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage(""); setError("");
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    const supabase = createClient();
    if (!supabase) { setError("Authentication is not configured yet. The app needs its own Supabase project URL and publishable key."); setBusy(false); return; }
    try {
      if (isSignup) {
        const displayName = String(form.get("displayName") ?? "").trim();
        const role = String(form.get("role") ?? "parent");
        const { error: authError } = await supabase.auth.signUp({
          email, password,
          options: {
            data: { display_name: displayName, role: role === "tutor" ? "tutor" : "parent" },
            emailRedirectTo: `${window.location.origin}/auth/callback?next=/account`,
          },
        });
        if (authError) throw authError;
        setMessage("Account request received. Check your email for the verification link before signing in.");
        formElement.reset();
      } else {
        const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
        if (authError) throw authError;
        window.location.assign("/account");
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong. Please try again.");
    } finally { setBusy(false); }
  }

  return <form className="auth-form" onSubmit={submit}>
    {isSignup && <>
      <label>Full name<input name="displayName" required minLength={2} maxLength={100} autoComplete="name" /></label>
      <label>I&apos;m joining as<select name="role" defaultValue="parent"><option value="parent">Parent / student (adult account)</option><option value="tutor">Tutor</option></select></label>
    </>}
    <label>Email address<input name="email" type="email" required autoComplete="email" maxLength={254} /></label>
    <label>Password<input name="password" type="password" required minLength={8} maxLength={128} autoComplete={isSignup ? "new-password" : "current-password"} /></label>
    {error && <p className="auth-error" role="alert">{error}</p>}
    {message && <p className="auth-success" role="status">{message}</p>}
    <button className="button" type="submit" disabled={busy}>{busy ? "Please wait…" : isSignup ? "Create account" : "Sign in"}</button>
    <p className="auth-switch">{isSignup ? "Already registered?" : "New to TutorSathi?"} <Link href={isSignup ? "/login" : "/signup"}>{isSignup ? "Sign in" : "Create an account"}</Link></p>
    <p className="form-note">Use an adult parent/guardian account for learners under 18. Do not create independent child accounts.</p>
  </form>;
}

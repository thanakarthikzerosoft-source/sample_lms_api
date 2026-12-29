"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

export function AdminLoginForm() {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setIsError(false);
    setIsLoading(true);

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "");
    const password = String(formData.get("password") ?? "");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, adminOnly: true }),
      });
      const data = (await response.json()) as { message?: string; error?: string };
      if (!response.ok) throw new Error(data.error ?? "Sign in failed. Please try again.");

      router.replace("/admin");
      router.refresh();
    } catch (error) {
      setIsError(true);
      setMessage(error instanceof Error ? error.message : "Sign in failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <Link className="brand auth-brand" href="/" aria-label="Learnly admin home">
        <span className="brand-mark">L</span>
        <span>learnly</span>
      </Link>
      <section className="auth-card" aria-labelledby="admin-login-title">
        <div className="auth-card-top">
          <span className="eyebrow">LEARNLY ADMINISTRATION</span>
          <h1 id="admin-login-title">Admin sign in</h1>
          <p>Sign in with an administrator account to manage the platform.</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label>
            Email address
            <input
              autoComplete="email"
              name="email"
              type="email"
              placeholder="admin@example.com"
              required
              maxLength={254}
            />
          </label>
          <label>
            Password
            <input
              autoComplete="current-password"
              name="password"
              type="password"
              placeholder="Your password"
              required
              maxLength={72}
            />
          </label>

          <button className="button button-primary button-full" type="submit" disabled={isLoading}>
            {isLoading ? "Please wait…" : "Sign in to admin"}
            {!isLoading && <span aria-hidden="true">→</span>}
          </button>

          {message && (
            <p className={isError ? "form-message is-error" : "form-message is-success"} role="status">
              {message}
            </p>
          )}
        </form>

        <div className="auth-footer">Authorized administrators only.</div>
      </section>
    </main>
  );
}

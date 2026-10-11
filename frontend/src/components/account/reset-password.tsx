"use client";
import { useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
export function ResetPassword({ uid, token }: { uid: string; token: string }) {
  const [message, setMessage] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  return (
    <div className="auth-wrap">
      {done ? (
        <>
          <p role="status">{message}</p>
          <Link href="/account" className="button" style={{ marginTop: 20 }}>
            Sign in
          </Link>
        </>
      ) : (
        <form
          onSubmit={async (event) => {
            event.preventDefault();
            setBusy(true);
            const data = new FormData(event.currentTarget);
            try {
              const result = await api<{ message: string }>(
                "auth/password-reset/confirm/",
                "POST",
                { uid, token, password: data.get("password") },
              );
              setMessage(result.message);
              setDone(true);
            } catch (error) {
              setMessage(error instanceof Error ? error.message : "Please retry.");
            } finally {
              setBusy(false);
            }
          }}
        >
          <div className="field">
            <label htmlFor="new-password">New password (at least 10 characters)</label>
            <input
              id="new-password"
              name="password"
              type="password"
              minLength={10}
              maxLength={128}
              autoComplete="new-password"
              required
            />
          </div>
          <button className="button full" disabled={busy}>
            Reset your password
          </button>
          <p role="status" className="form-status">
            {message}
          </p>
        </form>
      )}
    </div>
  );
}

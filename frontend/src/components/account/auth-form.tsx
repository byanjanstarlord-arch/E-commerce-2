"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight } from "lucide-react";
import { api, session } from "@/lib/api";
import type { AuthResult } from "@/hooks/use-commerce";
const schema = z.object({
  name: z.string().max(100).optional(),
  email: z.email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password.").max(128),
});
export function AuthForm() {
  const [mode, setMode] = useState<"login" | "register" | "reset">("login");
  const [message, setMessage] = useState("");
  const client = useQueryClient();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) });
  const [resetEmail, setResetEmail] = useState("");
  return (
    <div className="auth-wrap">
      <div className="auth-tabs" role="tablist" aria-label="Account access">
        <button
          role="tab"
          aria-selected={mode === "login"}
          onClick={() => {
            setMode("login");
            setMessage("");
          }}
        >
          Sign in
        </button>
        <button
          role="tab"
          aria-selected={mode === "register"}
          onClick={() => {
            setMode("register");
            setMessage("");
          }}
        >
          Create an account
        </button>
      </div>
      {mode === "reset" ? (
        <form
          onSubmit={async (event) => {
            event.preventDefault();
            try {
              const result = await api<{ message: string }>("auth/password-reset/", "POST", {
                email: resetEmail,
              });
              setMessage(result.message);
            } catch (error) {
              setMessage(error instanceof Error ? error.message : "Please retry.");
            }
          }}
        >
          <div className="field">
            <label htmlFor="reset-email">Your email address</label>
            <input
              id="reset-email"
              type="email"
              required
              value={resetEmail}
              autoComplete="email"
              onChange={(event) => setResetEmail(event.target.value)}
            />
          </div>
          <button className="button full">
            Send reset link
            <ArrowRight size={17} />
          </button>
          <p className="subtle" style={{ marginTop: 15 }}>
            Email delivery is not connected in this demo. Recovery links are available to the person
            running the demonstration.
          </p>
        </form>
      ) : (
        <form
          noValidate
          onSubmit={handleSubmit(async (values) => {
            if (mode === "register" && (!values.name?.trim() || values.password.length < 10)) {
              setMessage("Enter your name and a password of at least 10 characters.");
              return;
            }
            try {
              const result = await api<AuthResult>(`auth/${mode}/`, "POST", values);
              await session(true);
              client.setQueryData(["profile"], result.profile);
              client.setQueryData(["cart"], result.cart);
              await client.invalidateQueries({ queryKey: ["wishlist"] });
            } catch (error) {
              setMessage(error instanceof Error ? error.message : "Please try again.");
            }
          })}
        >
          {mode === "register" && (
            <div className="field">
              <label htmlFor="auth-name">Your name</label>
              <input id="auth-name" autoComplete="name" {...register("name")} />
            </div>
          )}
          <div className="field">
            <label htmlFor="auth-email">Email address</label>
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              {...register("email")}
              aria-invalid={!!errors.email}
            />
            {errors.email && <p className="field-error">{errors.email.message}</p>}
          </div>
          <div className="field">
            <label htmlFor="auth-password">
              Password{mode === "register" ? " (at least 10 characters)" : ""}
            </label>
            <input
              id="auth-password"
              type="password"
              autoComplete={mode === "register" ? "new-password" : "current-password"}
              {...register("password")}
              aria-invalid={!!errors.password}
            />
            {errors.password && <p className="field-error">{errors.password.message}</p>}
          </div>
          <button className="button full" disabled={isSubmitting}>
            {isSubmitting ? "One moment…" : mode === "register" ? "Create your account" : "Sign in"}
            <ArrowRight size={17} />
          </button>
          <button
            type="button"
            className="text-link"
            onClick={() => {
              setMode("reset");
              setMessage("");
            }}
          >
            Forgot your password?
          </button>
        </form>
      )}
      <p role="status" className="form-status">
        {message}
      </p>
    </div>
  );
}

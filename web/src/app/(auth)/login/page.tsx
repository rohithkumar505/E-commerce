"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/providers/AuthProvider";
import {
  AuthShell,
  FormError,
  PasswordField,
  SocialButtons,
  TextField,
  TrustNote,
  buttonPrimary,
} from "@/components/ui/auth";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(undefined);
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Enter a valid email address.");
    if (password.length < 6) return setError("Password must be at least 6 characters.");
    setSubmitting(true);
    try {
      const result = await login(email, password);
      if (!result.ok) {
        setError(result.error);
      } else {
        router.push("/account");
      }
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Login to your Velvora account to shop your wishlist and track orders."
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <FormError message={error} />
        <TextField
          type="email"
          placeholder="Email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
        />
        <PasswordField
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
        />
        <div className="flex justify-end">
          <Link href="/forgot-password" className="text-xs font-semibold uppercase tracking-wider text-brand hover:underline">
            Forgot password?
          </Link>
        </div>
        <button type="submit" disabled={submitting} className={buttonPrimary}>
          {submitting ? "Logging in…" : "Login"}
        </button>
      </form>
      <SocialButtons
        onNotice={() =>
          alert("Google/Apple OAuth will be wired to the real backend in a later phase.")
        }
      />
      <TrustNote />
      <p className="mt-6 text-center text-sm text-neutral-500">
        New to Velvora?{" "}
        <Link href="/register" className="font-semibold text-brand hover:underline">
          Create account
        </Link>
      </p>
    </AuthShell>
  );
}

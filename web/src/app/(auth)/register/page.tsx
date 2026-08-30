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

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(undefined);
    if (name.trim().length < 2) return setError("Enter your full name.");
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Enter a valid email address.");
    if (password.length < 6) return setError("Password must be at least 6 characters.");
    if (password !== confirm) return setError("Passwords do not match.");
    setSubmitting(true);
    try {
      const result = await register(name, email, password);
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
      title="Join Velvora"
      subtitle="Sign up in under a minute — unlock wishlist, faster checkout and member prices."
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <FormError message={error} />
        <TextField
          type="text"
          placeholder="Full name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoComplete="name"
        />
        <TextField
          type="email"
          placeholder="Email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
        />
        <PasswordField
          placeholder="Password (min 6 characters)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="new-password"
        />
        <PasswordField
          placeholder="Confirm password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          autoComplete="new-password"
        />
        <button type="submit" disabled={submitting} className={buttonPrimary}>
          {submitting ? "Creating account…" : "Create Account"}
        </button>
        <p className="text-center text-[11px] leading-relaxed text-neutral-400">
          By signing up you agree to our Terms of Use and Privacy Policy.
        </p>
      </form>
      <SocialButtons
        onNotice={() =>
          alert("Google/Apple OAuth will be wired to the real backend in a later phase.")
        }
      />
      <TrustNote />
      <p className="mt-6 text-center text-sm text-neutral-500">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-brand hover:underline">
          Login
        </Link>
      </p>
    </AuthShell>
  );
}

"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import {
  AuthShell,
  FormError,
  FormSuccess,
  PasswordField,
  buttonPrimary,
} from "@/components/ui/auth";
import { OtpInput } from "@/components/ui/OtpInput";

type Step = "email" | "otp" | "reset" | "done";

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string>();
  const [success, setSuccess] = useState<string>();
  const [submitting, setSubmitting] = useState(false);
  const supabase = createClient();

  async function submitEmail(e: FormEvent) {
    e.preventDefault();
    setError(undefined);
    setSuccess(undefined);
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Enter a valid email address.");

    setSubmitting(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email);
      if (error) {
        setError(error.message);
      } else {
        setStep("otp");
        setSuccess("OTP recovery code has been sent to your email.");
      }
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setSubmitting(false);
    }
  }

  async function submitOtp(e: FormEvent) {
    e.preventDefault();
    setError(undefined);
    if (otp.length < 6) return setError("Enter all 6 digits of the OTP.");

    setSubmitting(true);
    try {
      const { error } = await supabase.auth.verifyOtp({
        email,
        token: otp,
        type: "recovery",
      });
      if (error) {
        setError(error.message);
      } else {
        setStep("reset");
      }
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setSubmitting(false);
    }
  }

  async function submitReset(e: FormEvent) {
    e.preventDefault();
    setError(undefined);
    if (password.length < 6) return setError("Password must be at least 6 characters.");
    if (password !== confirm) return setError("Passwords do not match.");

    setSubmitting(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password,
      });
      if (error) {
        setError(error.message);
      } else {
        setStep("done");
      }
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell
      title="Reset Password"
      subtitle={
        step === "done"
          ? "All done — your password has been updated."
          : "We'll verify your identity in a few quick steps."
      }
    >
      {step === "email" && (
        <form onSubmit={submitEmail} className="space-y-4">
          <FormError message={error} />
          <input
            type="email"
            placeholder="Registered email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={submitting}
            className="w-full rounded-lg border border-neutral-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/15 disabled:bg-neutral-50 disabled:text-neutral-400"
          />
          <button type="submit" disabled={submitting} className={buttonPrimary}>
            {submitting ? "Sending OTP…" : "Send OTP"}
          </button>
        </form>
      )}

      {step === "otp" && (
        <form onSubmit={submitOtp} className="space-y-5">
          <FormSuccess message={success} />
          <FormError message={error} />
          <OtpInput value={otp} onChange={setOtp} />
          <button type="submit" disabled={submitting} className={buttonPrimary}>
            {submitting ? "Verifying…" : "Verify OTP"}
          </button>
        </form>
      )}

      {step === "reset" && (
        <form onSubmit={submitReset} className="space-y-4">
          <FormError message={error} />
          <PasswordField
            placeholder="New password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={submitting}
          />
          <PasswordField
            placeholder="Confirm new password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            disabled={submitting}
          />
          <button type="submit" disabled={submitting} className={buttonPrimary}>
            {submitting ? "Updating…" : "Update Password"}
          </button>
        </form>
      )}

      {step === "done" && (
        <div className="space-y-4">
          <FormSuccess message="Password reset successfully. You can now login." />
          <Link href="/login" className={`${buttonPrimary} block text-center`}>
            Go to Login
          </Link>
        </div>
      )}

      <p className="mt-8 text-center text-sm text-neutral-500">
        Remembered it?{" "}
        <Link href="/login" className="font-semibold text-brand hover:underline">
          Back to Login
        </Link>
      </p>
    </AuthShell>
  );
}

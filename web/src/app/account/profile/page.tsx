"use client";

import { useState, type FormEvent } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { FormError, FormSuccess, buttonClass, inputClass } from "@/components/ui/auth";

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [gender, setGender] = useState<NonNullable<
    import("@/types/user").User["gender"]
  > | "">(user?.gender ?? "");
  const [error, setError] = useState<string>();
  const [success, setSuccess] = useState<string>();

  if (!user) return null;

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(undefined);
    setSuccess(undefined);
    if (name.trim().length < 2) return setError("Enter your full name.");
    if (phone && !/^\d{10}$/.test(phone.replace(/\D/g, "").slice(-10)))
      return setError("Enter a valid 10-digit phone number.");
    updateProfile({
      name: name.trim(),
      phone: phone.trim() || undefined,
      gender: gender === "" ? undefined : gender,
    });
    setSuccess("Profile updated successfully.");
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">Profile Details</h1>
      <form onSubmit={onSubmit} className="max-w-md space-y-4 rounded-xl border border-neutral-200 p-6">
        <FormError message={error} />
        <FormSuccess message={success} />
        <div>
          <label className="mb-1 block text-xs font-medium text-neutral-500">Full Name</label>
          <input value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-neutral-500">Email (cannot change)</label>
          <input value={user.email} disabled className={`${inputClass} bg-neutral-100 text-neutral-400`} />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-neutral-500">Mobile Number</label>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="10-digit mobile"
            className={inputClass}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-neutral-500">Gender</label>
          <select
            value={gender}
            onChange={(e) => setGender(e.target.value as typeof gender)}
            className={inputClass}
          >
            <option value="">Prefer not to say</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
        </div>
        <button type="submit" className={buttonClass}>
          Save Changes
        </button>
      </form>
    </div>
  );
}

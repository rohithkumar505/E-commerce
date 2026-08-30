"use client";

import { useState, type FormEvent } from "react";
import type { Address } from "@/types/user";
import { useAuth } from "@/components/providers/AuthProvider";
import { FormError, buttonClass, inputClass } from "@/components/ui/auth";

const EMPTY: Omit<Address, "id" | "isDefault"> & { isDefault?: boolean } = {
  label: "Home",
  fullName: "",
  phone: "",
  line1: "",
  line2: "",
  city: "",
  state: "",
  pincode: "",
  type: "home",
};

const STATES = [
  "Andhra Pradesh", "Assam", "Bihar", "Chhattisgarh", "Delhi", "Goa", "Gujarat",
  "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala",
  "Madhya Pradesh", "Maharashtra", "Odisha", "Punjab", "Rajasthan", "Tamil Nadu",
  "Telangana", "Uttar Pradesh", "Uttarakhand", "West Bengal",
];

export default function AddressesPage() {
  const { user, addAddress, updateAddress, removeAddress } = useAuth();
  const [form, setForm] = useState<typeof EMPTY | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string>();

  if (!user) return null;

  function startAdd() {
    setEditingId(null);
    setForm({ ...EMPTY, fullName: user!.name });
    setError(undefined);
  }

  function startEdit(address: Address) {
    setEditingId(address.id);
    setForm({
      label: address.label,
      fullName: address.fullName,
      phone: address.phone,
      line1: address.line1,
      line2: address.line2,
      city: address.city,
      state: address.state,
      pincode: address.pincode,
      type: address.type,
      isDefault: address.isDefault,
    });
    setError(undefined);
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form) return;
    setError(undefined);
    if (!form.fullName.trim()) return setError("Enter the full name.");
    if (!/^\d{10}$/.test(form.phone.replace(/\D/g, ""))) return setError("Enter a valid 10-digit phone.");
    if (form.line1.trim().length < 5) return setError("Address line 1 looks too short.");
    if (!form.city.trim() || !form.state) return setError("Enter city and select state.");
    if (!/^\d{6}$/.test(form.pincode)) return setError("Pincode must be 6 digits.");

    if (editingId) updateAddress(editingId, form);
    else addAddress(form);
    setForm(null);
    setEditingId(null);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Saved Addresses</h1>
        {!form && (
          <button onClick={startAdd} className="rounded-md bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
            + Add New
          </button>
        )}
      </div>

      {form && (
        <form onSubmit={onSubmit} className="max-w-lg space-y-4 rounded-xl border border-neutral-200 p-6">
          <p className="font-semibold">{editingId ? "Edit Address" : "Add New Address"}</p>
          <FormError message={error} />
          <div className="grid grid-cols-2 gap-3">
            <input placeholder="Full name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className={inputClass} />
            <input placeholder="10-digit phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputClass} />
          </div>
          <input placeholder="Flat, House no., Building" value={form.line1} onChange={(e) => setForm({ ...form, line1: e.target.value })} className={inputClass} />
          <input placeholder="Area, Colony, Street (optional)" value={form.line2 ?? ""} onChange={(e) => setForm({ ...form, line2: e.target.value })} className={inputClass} />
          <div className="grid grid-cols-3 gap-3">
            <input placeholder="Pincode" value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value.replace(/\D/g, "").slice(0, 6) })} className={inputClass} />
            <input placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className={inputClass} />
            <select value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className={inputClass}>
              <option value="">State</option>
              {STATES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div className="flex gap-4 text-sm">
            {(["home", "work"] as const).map((t) => (
              <label key={t} className="flex cursor-pointer items-center gap-1.5 capitalize">
                <input type="radio" checked={form.type === t} onChange={() => setForm({ ...form, type: t })} />
                {t}
              </label>
            ))}
          </div>
          <div className="flex gap-3">
            <button type="submit" className={`${buttonClass} flex-1`}>
              {editingId ? "Update Address" : "Save Address"}
            </button>
            <button type="button" onClick={() => setForm(null)} className="rounded-md border border-neutral-300 px-4 text-sm font-medium hover:bg-neutral-50">
              Cancel
            </button>
          </div>
        </form>
      )}

      {user.addresses.length === 0 && !form && (
        <p className="rounded-xl border border-dashed border-neutral-300 px-4 py-12 text-center text-sm text-neutral-400">
          No addresses saved yet.
        </p>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {user.addresses.map((address) => (
          <div key={address.id} className={`rounded-xl border p-5 ${address.isDefault ? "border-brand" : "border-neutral-200"}`}>
            <div className="flex items-center gap-2">
              <span className="font-semibold">{address.fullName}</span>
              <span className="rounded bg-neutral-100 px-1.5 py-0.5 text-[10px] uppercase text-neutral-500">{address.type}</span>
              {address.isDefault && (
                <span className="rounded bg-brand/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-brand">Default</span>
              )}
            </div>
            <p className="mt-2 text-sm leading-relaxed text-neutral-600">
              {address.line1}
              {address.line2 ? `, ${address.line2}` : ""}, {address.city}, {address.state} — {address.pincode}
              <br />
              Phone: {address.phone}
            </p>
            <div className="mt-4 flex gap-4 text-sm font-medium">
              <button onClick={() => startEdit(address)} className="text-brand hover:underline">Edit</button>
              <button onClick={() => removeAddress(address.id)} className="text-red-600 hover:underline">Remove</button>
              {!address.isDefault && (
                <button onClick={() => updateAddress(address.id, { isDefault: true })} className="text-neutral-500 hover:text-brand hover:underline">
                  Set as Default
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

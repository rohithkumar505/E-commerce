"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Address, User, UserRole } from "@/types/user";
import { createClient } from "@/lib/supabase/client";
import type { Profile, Address as DbAddress } from "@/types/database";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  register: (
    name: string,
    email: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateProfile: (patch: Partial<Pick<User, "name" | "phone" | "gender">>) => Promise<void>;
  addAddress: (address: Omit<Address, "id" | "isDefault"> & { isDefault?: boolean }) => Promise<void>;
  updateAddress: (id: string, patch: Partial<Address>) => Promise<void>;
  removeAddress: (id: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

// Map a DB address row to the frontend Address shape
function mapDbAddress(addr: DbAddress): Address {
  return {
    id: addr.id,
    label: addr.label ?? "Home",
    fullName: addr.name,
    phone: addr.phone,
    line1: addr.line1,
    line2: addr.line2 ?? undefined,
    city: addr.city,
    state: addr.state,
    pincode: addr.pincode,
    type: addr.type as "home" | "work",
    isDefault: addr.is_default,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  const fetchAndSetUser = useCallback(
    async (userId: string, authEmail?: string) => {
      try {
        // Fetch profile (no email column in profiles — email lives in auth.users)
        const { data: profileData, error: profileError } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", userId)
          .single();

        if (profileError || !profileData) {
          console.error("Error fetching user profile:", profileError);
          setUser(null);
          return;
        }

        const profile = profileData as Profile;

        // Fetch addresses separately
        const { data: addressData } = await supabase
          .from("addresses")
          .select("*")
          .eq("user_id", userId)
          .order("is_default", { ascending: false });

        const mappedUser: User = {
          id: profile.id,
          name: profile.name ?? "",
          email: authEmail ?? "",
          phone: profile.phone ?? undefined,
          gender: profile.gender as "male" | "female" | "other" | undefined,
          role: (profile.role ?? "customer") as UserRole,
          addresses: ((addressData ?? []) as DbAddress[]).map(mapDbAddress),
          createdAt: profile.created_at,
        };
        setUser(mappedUser);
      } catch (err) {
        console.error("Unexpected error fetching user profile:", err);
        setUser(null);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useEffect(() => {
    // Initial session check
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        fetchAndSetUser(session.user.id, session.user.email).finally(() =>
          setLoading(false)
        );
      } else {
        setUser(null);
        setLoading(false);
      }
    });

    // Listen to auth state changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      setLoading(true);
      if (session) {
        await fetchAndSetUser(session.user.id, session.user.email);
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) return { ok: false, error: error.message };
      return { ok: true };
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { name, role: "customer" } },
      });
      if (error) return { ok: false, error: error.message };
      return { ok: true };
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateProfile = useCallback(
    async (patch: Partial<Pick<User, "name" | "phone" | "gender">>) => {
      if (!user) return;

      const dbPatch: Record<string, unknown> = {};
      if (patch.name !== undefined) dbPatch.name = patch.name;
      if (patch.phone !== undefined) dbPatch.phone = patch.phone ?? null;
      if (patch.gender !== undefined) dbPatch.gender = patch.gender ?? null;

      const { error } = await supabase
        .from("profiles")
        .update(dbPatch as never)
        .eq("id", user.id);

      if (error) {
        console.error("Error updating profile:", error);
        throw error;
      }
      await fetchAndSetUser(user.id, user.email);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [user]
  );

  const addAddress = useCallback(
    async (input: Omit<Address, "id" | "isDefault"> & { isDefault?: boolean }) => {
      if (!user) return;
      const isDefault = input.isDefault ?? false;

      if (isDefault) {
        await supabase
          .from("addresses")
          .update({ is_default: false } as never)
          .eq("user_id", user.id);
      }

      const insertPayload: Record<string, unknown> = {
        user_id: user.id,
        label: input.label,
        name: input.fullName,
        phone: input.phone,
        line1: input.line1,
        line2: input.line2 ?? null,
        city: input.city,
        state: input.state,
        pincode: input.pincode,
        type: input.type,
        is_default: isDefault,
      };
      const { error } = await supabase.from("addresses").insert(insertPayload as never);

      if (error) {
        console.error("Error adding address:", error);
        throw error;
      }
      await fetchAndSetUser(user.id, user.email);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [user]
  );

  const updateAddress = useCallback(
    async (id: string, patch: Partial<Address>) => {
      if (!user) return;
      const isDefault = patch.isDefault;

      if (isDefault) {
        await supabase
          .from("addresses")
          .update({ is_default: false } as never)
          .eq("user_id", user.id);
      }

      const updatePayload: Record<string, unknown> = {};
      if (patch.label !== undefined) updatePayload.label = patch.label;
      if (patch.fullName !== undefined) updatePayload.name = patch.fullName;
      if (patch.phone !== undefined) updatePayload.phone = patch.phone;
      if (patch.line1 !== undefined) updatePayload.line1 = patch.line1;
      if (patch.line2 !== undefined) updatePayload.line2 = patch.line2 ?? null;
      if (patch.city !== undefined) updatePayload.city = patch.city;
      if (patch.state !== undefined) updatePayload.state = patch.state;
      if (patch.pincode !== undefined) updatePayload.pincode = patch.pincode;
      if (patch.type !== undefined) updatePayload.type = patch.type;
      if (patch.isDefault !== undefined) updatePayload.is_default = patch.isDefault;

      const { error } = await supabase
        .from("addresses")
        .update(updatePayload as never)
        .eq("id", id)
        .eq("user_id", user.id);

      if (error) {
        console.error("Error updating address:", error);
        throw error;
      }
      await fetchAndSetUser(user.id, user.email);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [user]
  );

  const removeAddress = useCallback(
    async (id: string) => {
      if (!user) return;
      const { error } = await supabase
        .from("addresses")
        .delete()
        .eq("id", id)
        .eq("user_id", user.id);

      if (error) {
        console.error("Error removing address:", error);
        throw error;
      }
      await fetchAndSetUser(user.id, user.email);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [user]
  );

  const value = useMemo(
    () => ({
      user,
      loading,
      login,
      register,
      logout,
      updateProfile,
      addAddress,
      updateAddress,
      removeAddress,
    }),
    [user, loading, login, register, logout, updateProfile, addAddress, updateAddress, removeAddress]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}

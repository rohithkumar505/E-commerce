import type { User, UserRole } from "@/types/user";

interface StoredUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  gender?: User["gender"];
  role?: UserRole;
  passwordHash: string;
  addresses: User["addresses"];
  createdAt: string;
}

interface Session {
  token: string;
  userId: string;
}

const USERS_KEY = "rangvo_users";
const SESSION_KEY = "rangvo_session";
const AUTH_EVENT = "rangvo-auth";

export const DEMO_ADMIN = {
  email: "admin@velvora.com",
  password: "admin123",
};

export const DEMO_STAFF = {
  email: "staff@velvora.com",
  password: "staff123",
};

function readUsers(): StoredUser[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) ?? "[]") as StoredUser[];
  } catch {
    return [];
  }
}

function writeUsers(users: StoredUser[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  emitChange();
}

export function hashPassword(password: string): string {
  return btoa(`rv$${password}$demo`);
}

export function findByEmail(email: string): StoredUser | undefined {
  return readUsers().find((u) => u.email.toLowerCase() === email.toLowerCase());
}

export function findById(id: string): StoredUser | undefined {
  return readUsers().find((u) => u.id === id);
}

/** One-time demo seeding so the Seller Panel is testable immediately. */
export function ensureSeedStaff(): void {
  if (typeof window === "undefined") return;
  if (!findByEmail(DEMO_ADMIN.email))
    createUser({
      name: "Store Owner",
      email: DEMO_ADMIN.email,
      password: DEMO_ADMIN.password,
      role: "superadmin",
    });
  if (!findByEmail(DEMO_STAFF.email))
    createUser({
      name: "Support Staff",
      email: DEMO_STAFF.email,
      password: DEMO_STAFF.password,
      role: "staff",
    });
}

export function getAllPublicUsers(): User[] {
  return readUsers().map(toPublicUser);
}

const allUsersCache: { raw: string | null; value: User[] } = { raw: null, value: [] };

export function getAllPublicUsersSnapshot(): User[] {
  if (typeof window === "undefined") return allUsersCache.value;
  const raw = localStorage.getItem(USERS_KEY);
  if (allUsersCache.raw === raw) return allUsersCache.value;
  allUsersCache.raw = raw;
  allUsersCache.value = readUsers().map(toPublicUser);
  return allUsersCache.value;
}

export function createUser(input: {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
}): StoredUser {
  const user: StoredUser = {
    id: crypto.randomUUID(),
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    passwordHash: hashPassword(input.password),
    role: input.role ?? "customer",
    addresses: [],
    createdAt: new Date().toISOString(),
  };
  writeUsers([...readUsers(), user]);
  return user;
}

export function updateUser(id: string, patch: Partial<StoredUser>): StoredUser | undefined {
  const users = readUsers();
  const idx = users.findIndex((u) => u.id === id);
  if (idx === -1) return undefined;
  users[idx] = { ...users[idx], ...patch };
  writeUsers(users);
  return users[idx];
}

export function verifyPassword(user: StoredUser, password: string): boolean {
  return user.passwordHash === hashPassword(password);
}

export function toPublicUser(u: StoredUser): User {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone,
    gender: u.gender,
    role: u.role ?? "customer",
    addresses: u.addresses,
    createdAt: u.createdAt,
  };
}

export function saveSession(userId: string) {
  const token = btoa(JSON.stringify({ sub: userId, iat: Date.now() }));
  localStorage.setItem(SESSION_KEY, JSON.stringify({ token, userId }));
  emitChange();
}

export function getSession(): Session | null {
  if (typeof window === "undefined") return null;
  try {
    const s = JSON.parse(localStorage.getItem(SESSION_KEY) ?? "null") as Session | null;
    return s && s.token && s.userId ? s : null;
  } catch {
    return null;
  }
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
  emitChange();
}

/** Snapshot reader for useSyncExternalStore — cached so React can compare by reference. */
const userCache: { key: string; value: User | null } = { key: "", value: null };

export function getSnapshotUser(): User | null {
  if (typeof window === "undefined") return null;
  const sessionRaw = localStorage.getItem(SESSION_KEY);
  const usersRaw = localStorage.getItem(USERS_KEY);
  const cacheKey = `${sessionRaw ?? ""}|${usersRaw ?? ""}`;
  if (userCache.key === cacheKey) return userCache.value;
  let session: Session | null = null;
  try {
    session = sessionRaw ? (JSON.parse(sessionRaw) as Session | null) : null;
  } catch {
    session = null;
  }
  const stored = session?.userId ? findById(session.userId) : undefined;
  userCache.key = cacheKey;
  userCache.value = stored ? toPublicUser(stored) : null;
  return userCache.value;
}

export function getServerSnapshotUser(): User | null {
  return null;
}

export function subscribeAuth(listener: () => void): () => void {
  window.addEventListener("storage", listener);
  window.addEventListener(AUTH_EVENT, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(AUTH_EVENT, listener);
  };
}

function emitChange() {
  window.dispatchEvent(new Event(AUTH_EVENT));
}

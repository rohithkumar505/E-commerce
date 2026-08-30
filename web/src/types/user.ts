export type UserRole = "customer" | "staff" | "admin" | "superadmin";

export interface Address {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  type: "home" | "work";
  isDefault: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  gender?: "male" | "female" | "other";
  role: UserRole;
  addresses: Address[];
  createdAt: string;
}

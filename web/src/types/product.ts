import type { Gender } from "@/lib/constants";

export type ArtType =
  | "tshirt"
  | "shirt"
  | "kurta"
  | "dress"
  | "saree"
  | "jeans"
  | "lehenga"
  | "hoodie"
  | "jacket"
  | "frock"
  | "coord"
  | "romper";

export interface ColorOption {
  name: string;
  hex: string;
}

export interface VariantStock {
  size: string;
  color: string;
  qty: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  brandLabel: string;
  gender: Gender;
  subcategory: string;
  art: ArtType;
  price: number;
  mrp: number;
  colors: ColorOption[];
  sizes: string[];
  fabric: string;
  fit: string;
  pattern: string;
  occasion: string[];
  rating: number;
  reviewCount: number;
  description: string;
  highlights: string[];
  createdAt: string;
  isNew?: boolean;
}

export interface BagItem {
  productId: string;
  slug: string;
  name: string;
  size: string;
  color: string;
  price: number;
  qty: number;
}

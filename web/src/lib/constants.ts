export const BRAND_NAME = "Velvora";

export const BRAND_TAGLINE = "Style that feels like you";

export const SUPPORT_EMAIL = "support@velvora.example.com";

export type Gender = "men" | "women" | "kids";

export interface CategoryColumn {
  title: string;
  items: string[];
}

export interface CategoryNav {
  label: string;
  href: string;
  columns: CategoryColumn[];
}

/** Clothing-only store — Ethnic, Western & Essentials per audience (Myntra/Ajio-style taxonomy). */
export const CATEGORY_NAV: CategoryNav[] = [
  {
    label: "Men",
    href: "/men",
    columns: [
      {
        title: "Westernwear",
        items: ["New Arrivals", "T-Shirts & Polos", "Shirts", "Jeans", "Trousers & Chinos", "Hoodies & Sweatshirts", "Jackets & Blazers"],
      },
      {
        title: "Indian & Festive",
        items: ["Kurta Sets", "Nehru Jackets", "Ethnic Suits", "Dhoti Sets"],
      },
      {
        title: "Essentials",
        items: ["Innerwear", "Sleepwear", "Plus Size", "Sale"],
      },
    ],
  },
  {
    label: "Women",
    href: "/women",
    columns: [
      {
        title: "Westernwear",
        items: ["New Arrivals", "Dresses", "Tops & Tunics", "Jeans & Jeggings", "Co-ord Sets", "Skirts & Shorts"],
      },
      {
        title: "Ethnic",
        items: ["Kurtas & Suits", "Sarees", "Lehengas", "Anarkalis", "Dupattas"],
      },
      {
        title: "Essentials",
        items: ["Loungewear", "Nightwear", "Plus Size", "Sale"],
      },
    ],
  },
  {
    label: "Kids",
    href: "/kids",
    columns: [
      {
        title: "Boys",
        items: ["T-Shirts & Shirts", "Jeans & Bottoms", "Ethnic Sets", "Hoodies"],
      },
      {
        title: "Girls",
        items: ["Dresses & Frocks", "Tops & Leggings", "Ethnic Sets", "Skirts"],
      },
      {
        title: "Baby (0–2 yrs)",
        items: ["Rompers & Onesies", "Comfort Sets", "Sleepwear"],
      },
    ],
  },
];

/** Auto-generated types for Supabase — matches our migration schema. */

export type UserRole = "customer" | "staff" | "admin" | "superadmin";

export type OrderStatus =
  | "placed"
  | "confirmed"
  | "packed"
  | "shipped"
  | "out_for_delivery"
  | "delivered"
  | "cancelled"
  | "return_requested"
  | "returned"
  | "refunded";

export type PaymentStatus = "pending" | "captured" | "failed" | "refunded";

export type CouponType = "flat" | "percent" | "free_shipping";

export type ReviewStatus = "pending" | "published" | "rejected";

/* ------------------------------------------------------------------ */
/* Row types — each matches a Supabase table                          */
/* ------------------------------------------------------------------ */

export interface Profile {
  id: string;
  name: string;
  phone: string | null;
  gender: "male" | "female" | "other" | null;
  avatar_url: string | null;
  role: UserRole;
  created_at: string;
}

export interface Address {
  id: string;
  user_id: string;
  label: string;
  name: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  pincode: string;
  type: "home" | "work";
  is_default: boolean;
  created_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  parent_id: string | null;
  image_url: string | null;
  sort_order: number;
  gender: "men" | "women" | "kids" | null;
  created_at: string;
}

export interface DbProduct {
  id: string;
  name: string;
  slug: string;
  brand_label: string | null;
  description: string | null;
  highlights: string[] | null;
  gender: "men" | "women" | "kids";
  category_id: string | null;
  subcategory: string | null;
  fabric: string | null;
  fit: string | null;
  pattern: string | null;
  occasion: string[] | null;
  art: string | null;
  price: number; // stored in paise
  mrp: number;
  tax_percent: number;
  is_active: boolean;
  is_new: boolean;
  rating: number;
  review_count: number;
  created_at: string;
  updated_at: string;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  sku: string;
  size: string;
  color_name: string;
  color_hex: string;
  stock: number;
  price_override: number | null;
  is_active: boolean;
}

export interface ProductImage {
  id: string;
  product_id: string;
  url: string;
  alt: string | null;
  sort_order: number;
  is_primary: boolean;
}

export interface Coupon {
  id: string;
  code: string;
  type: CouponType;
  value: number;
  min_cart: number;
  max_discount: number | null;
  usage_limit: number | null;
  used_count: number;
  per_user_limit: number;
  expires_at: string | null;
  is_active: boolean;
  created_at: string;
}

export interface Order {
  id: string;
  order_number: string;
  user_id: string;
  status: OrderStatus;
  address: Record<string, unknown>;
  subtotal: number;
  discount: number;
  tax: number;
  shipping: number;
  total: number;
  coupon_code: string | null;
  payment_method: string | null;
  payment_id: string | null;
  payment_status: PaymentStatus;
  notes: string | null;
  tracking_id: string | null;
  tracking_url: string | null;
  placed_at: string;
  delivered_at: string | null;
  cancelled_at: string | null;
  updated_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  variant_id: string | null;
  name: string;
  size: string | null;
  color: string | null;
  quantity: number;
  price: number;
  mrp: number;
}

export interface Review {
  id: string;
  product_id: string;
  user_id: string;
  order_id: string | null;
  rating: number;
  title: string | null;
  body: string | null;
  images: string[] | null;
  is_verified_purchase: boolean;
  helpful_count: number;
  status: ReviewStatus;
  created_at: string;
}

export interface WishlistItem {
  user_id: string;
  product_id: string;
  created_at: string;
}

export interface CartItem {
  id: string;
  user_id: string;
  product_id: string;
  variant_id: string | null;
  quantity: number;
  created_at: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  subscribed_at: string;
  is_active: boolean;
}

/* ------------------------------------------------------------------ */
/* Supabase Database type (for typed client)                          */
/* ------------------------------------------------------------------ */

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Omit<Profile, "created_at"> & { created_at?: string };
        Update: Partial<Omit<Profile, "id">>;
      };
      addresses: {
        Row: Address;
        Insert: Omit<Address, "id" | "created_at"> & { id?: string; created_at?: string };
        Update: Partial<Omit<Address, "id">>;
      };
      categories: {
        Row: Category;
        Insert: Omit<Category, "id" | "created_at"> & { id?: string; created_at?: string };
        Update: Partial<Omit<Category, "id">>;
      };
      products: {
        Row: DbProduct;
        Insert: Omit<DbProduct, "id" | "created_at" | "updated_at" | "rating" | "review_count"> & {
          id?: string;
          created_at?: string;
          updated_at?: string;
          rating?: number;
          review_count?: number;
        };
        Update: Partial<Omit<DbProduct, "id">>;
      };
      product_variants: {
        Row: ProductVariant;
        Insert: Omit<ProductVariant, "id"> & { id?: string };
        Update: Partial<Omit<ProductVariant, "id">>;
      };
      product_images: {
        Row: ProductImage;
        Insert: Omit<ProductImage, "id"> & { id?: string };
        Update: Partial<Omit<ProductImage, "id">>;
      };
      coupons: {
        Row: Coupon;
        Insert: Omit<Coupon, "id" | "created_at" | "used_count"> & {
          id?: string;
          created_at?: string;
          used_count?: number;
        };
        Update: Partial<Omit<Coupon, "id">>;
      };
      orders: {
        Row: Order;
        Insert: Omit<Order, "id" | "placed_at" | "updated_at"> & {
          id?: string;
          placed_at?: string;
          updated_at?: string;
        };
        Update: Partial<Omit<Order, "id">>;
      };
      order_items: {
        Row: OrderItem;
        Insert: Omit<OrderItem, "id"> & { id?: string };
        Update: Partial<Omit<OrderItem, "id">>;
      };
      reviews: {
        Row: Review;
        Insert: Omit<Review, "id" | "created_at" | "helpful_count"> & {
          id?: string;
          created_at?: string;
          helpful_count?: number;
        };
        Update: Partial<Omit<Review, "id">>;
      };
      wishlist: {
        Row: WishlistItem;
        Insert: Omit<WishlistItem, "created_at"> & { created_at?: string };
        Update: Partial<WishlistItem>;
      };
      cart_items: {
        Row: CartItem;
        Insert: Omit<CartItem, "id" | "created_at"> & { id?: string; created_at?: string };
        Update: Partial<Omit<CartItem, "id">>;
      };
      newsletter_subscribers: {
        Row: NewsletterSubscriber;
        Insert: Omit<NewsletterSubscriber, "id" | "subscribed_at"> & {
          id?: string;
          subscribed_at?: string;
        };
        Update: Partial<Omit<NewsletterSubscriber, "id">>;
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
}

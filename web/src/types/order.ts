import type { ArtType } from "@/types/product";

export interface OrderItem {
  productId: string;
  slug: string;
  name: string;
  size: string;
  color: string;
  colorHex: string;
  art: ArtType;
  price: number;
  mrp: number;
  qty: number;
}

export interface OrderAddress {
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
}

export type DeliverySpeed = "standard" | "express";

export type PaymentMethod = "upi" | "card" | "netbanking" | "cod";

export type OrderStatus = "placed" | "packed" | "shipped" | "delivered" | "cancelled";

export interface OrderAmounts {
  mrpTotal: number;
  productDiscount: number;
  couponCode?: string;
  couponDiscount: number;
  shippingFee: number;
  codFee: number;
  giftWrapFee: number;
  total: number;
}

export interface Order {
  id: string;
  items: OrderItem[];
  address: OrderAddress;
  email: string;
  delivery: DeliverySpeed;
  giftWrap: boolean;
  giftMessage?: string;
  paymentMethod: PaymentMethod;
  amounts: OrderAmounts;
  placedAt: string;
  status: OrderStatus;
}

export interface Coupon {
  active?: boolean;
  code: string;
  label: string;
  type: "percent" | "flat" | "freeship";
  value?: number;
  minOrder: number;
  maxDiscount?: number;
}

export const COUPONS: Coupon[] = [
  {
    code: "WELCOME10",
    label: "10% off your first order",
    type: "percent",
    value: 10,
    minOrder: 999,
    maxDiscount: 300,
  },
  {
    code: "FLAT200",
    label: "Flat ₹200 off",
    type: "flat",
    value: 200,
    minOrder: 1999,
  },
  {
    code: "FREESHIP",
    label: "Free shipping, any order",
    type: "freeship",
    minOrder: 0,
  },
  {
    code: "VELVET15",
    label: "15% off above ₹2,999",
    type: "percent",
    value: 15,
    minOrder: 2999,
    maxDiscount: 700,
  },
];

import type { Timestamp } from 'firebase/firestore';

export type FirestoreDate = Timestamp | Date | string | number | { seconds: number; nanoseconds?: number } | null | undefined;

export const ORDER_STATUSES = [
  'Pending Payment',
  'Awaiting User Payment',
  'In Progress',
  'Completed',
  'Cancelled',
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number] | string;

export const UPDATE_REQUEST_STATUSES = [
  'Pending Review',
  'In Progress',
  'Completed',
  'Rejected',
] as const;

export type UpdateRequestStatus = (typeof UPDATE_REQUEST_STATUSES)[number] | string;

export interface ContactDetails {
  name?: string;
  email?: string;
  whatsapp?: string;
  phone?: string;
}

export interface PriceAddOns {
  logo?: number | boolean | string;
  content?: number | boolean | string;
  extraPages?: number | boolean | string;
  [key: string]: unknown;
}

export interface PriceBreakdown {
  basePrice?: number;
  addOns?: PriceAddOns;
  discount?: number;
  discountAmount?: number;
  subtotal?: number;
  totalPrice?: number;
  [key: string]: unknown;
}

export interface AppliedCoupon {
  code?: string;
  type?: 'percentage' | 'fixed' | string;
  value?: number;
  discount?: number;
  discountAmount?: number;
  [key: string]: unknown;
}

export interface PaymentDetails {
  paymentId?: string;
  orderId?: string;
  paidAt?: FirestoreDate;
  gateway?: string;
  method?: string;
  status?: string;
  amount?: number;
  [key: string]: unknown;
}

export interface OrderRecord {
  id: string;
  status?: OrderStatus;
  createdAt?: FirestoreDate;
  updatedAt?: FirestoreDate;
  selectedTemplate?: string;
  contactDetails?: ContactDetails;
  priceBreakdown?: PriceBreakdown;
  appliedCoupon?: AppliedCoupon | null;
  finalPrice?: number;
  estimatedPrice?: number;
  paymentDetails?: PaymentDetails;
  fullCustomizations?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface UpdateRequestRecord {
  id: string;
  orderId?: string;
  updateRequestText?: string;
  status?: UpdateRequestStatus;
  requestedAt?: FirestoreDate;
  [key: string]: unknown;
}

export interface CouponRecord {
  id: string;
  code: string;
  type: 'percentage' | 'fixed' | string;
  value: number;
  isActive: boolean;
  createdAt?: FirestoreDate;
  usageCount?: number;
  [key: string]: unknown;
}

export interface ContactMessageRecord {
  id: string;
  name?: string;
  senderName?: string;
  email?: string;
  subject?: string;
  message?: string;
  timestamp?: FirestoreDate;
  [key: string]: unknown;
}

export interface ClientSummary {
  email: string;
  name: string;
  whatsapp: string;
  totalOrders: number;
  completedOrders: number;
  totalSpend: number;
  lastOrderDate: Date | null;
}



export type UserRole = 'user' | 'admin' | 'concierge';

/**
 * Strict System Lifecycle States
 * Maps the journey from initial inquiry to final fulfillment.
 */
export type OrderStatus = 
  | 'PENDING_CONCIERGE'   // Initial State (Created)
  | 'PAYMENT_CONFIRMED'   // Payment Received
  | 'IN_PRODUCTION'       // Manufacturing/Preparation
  | 'SHIPPED'             // Dispatched
  | 'DELIVERED'           // Final State
  | 'CANCELLED';          // Voided

/**
 * Luxury Copy Mapping
 * Translates system states into client-facing premium terminology.
 */
export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING_CONCIERGE: 'Concierge Review',
  PAYMENT_CONFIRMED: 'Allocation Secured',
  IN_PRODUCTION: 'In Production',
  SHIPPED: 'In Transit',
  DELIVERED: 'Delivered',
  CANCELLED: 'Archived'
};

export interface LoginRequest {
  email: string;
  password: string;
}

export interface OrderPayload {
  items: CartItem[];
  shippingAddress: Address;
  totalAmount: number;
}

export interface NavLink {
  name: string;
  href: string;
}

export interface Project {
  id: number;
  title: string;
  category: string;
  year: string;
  image: string;
}

export interface SocialLink {
  platform: string;
  url: string;
  icon: string;
}

export interface CartItem {
  id: string | number; // Product ID
  cartItemId?: string; // Unique ID for the cart entry (DB _id or composite for guest)
  title: string;
  price: number;
  quantity: number;
  image: string;
  category: string; 
  productType?: 'APPAREL' | 'CARD'; // New Logic Separation
  description?: string;
  details?: Record<string, string>;
  selectedSize?: string;
  maxStock?: number;
}

export type WishlistItem = Omit<CartItem, 'quantity'>;

export interface Address {
  fullName: string;
  mobile: string;
  email: string;
  house: string;
  street: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
  type: 'Home' | 'Work';
}

export interface Order {
  id: string;
  code?: string; // Public reference code (e.g. DEUZ-XXXX)
  items: CartItem[];
  total: number;
  address: Address;
  date: string;
  deliveryDate: string;
  paymentStatus?: string; 
  orderStatus: OrderStatus; 
  contactMethod?: string;
  _id?: string; // Mongoose ID
  createdAt?: string;

  // Backend fields often returned directly
  totalAmount?: number;
  shippingAddress?: Address;
  conciergeCode?: string;
  updatedAt?: string;
  paymentLink?: string;
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  mobile: string;
  password?: string;
  joinedDate: string;
  orders: Order[];
  address?: Address;
  role?: UserRole;
  token?: string;
}
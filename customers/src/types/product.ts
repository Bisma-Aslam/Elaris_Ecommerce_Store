export interface ColorVariant {
  name: string;
  hexCode?: string;
  image: string;
}

export interface Product {
  id: number;
  name: string;
  price: number;
  originalPrice?: number | null;
  image: string;
  images?: string[];
  rating: number;
  reviews: number;
  isNew: boolean;
  isBestSeller: boolean;
  category: string;
  subCategory: string;
  description: string;
  inStock: boolean;
  quantity?: number;
  colorVariants?: ColorVariant[];
  selectedColor?: string;
  backendId?: string;
  slug?: string;
  imageAlt?: string;
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string;
  seoTags?: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface OrderItem {
  productId?: string;
  productName: string;
  productSlug?: string;
  image?: string;
  quantity: number;
  price: number;
}

export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

export interface CustomerOrder {
  _id: string;
  orderNumber: string;
  status: OrderStatus;
  customer: {
    firstName: string;
    lastName: string;
    email: string;
  };
  shippingAddress: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    postalCode: string;
  };
  items: OrderItem[];
  pricing: {
    subtotal: number;
    tax: number;
    shipping: number;
    total: number;
    currency: string;
  };
  payment: {
    method: string;
    status: 'pending' | 'paid' | 'failed';
    cardLast4?: string;
    cardHolder?: string;
    cardBrand?: string;
    stripePaymentIntentId?: string;
    stripeChargeId?: string;
    receiptUrl?: string;
  };
  notes?: string;
  source?: string;
  createdAt: string;
  updatedAt: string;
}

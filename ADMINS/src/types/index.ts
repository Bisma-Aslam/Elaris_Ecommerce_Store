export interface Product {
  id: number;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  images?: string[];
  imageAlt?: string;
  rating: number;
  reviews: number;
  isNew: boolean;
  isBestSeller: boolean;
  category: string;
  subCategory: string;
  description: string;
  inStock: boolean;
  quantity?: number;
  stock: number;
  status: 'active' | 'inactive' | 'out_of_stock' | 'draft';
  createdAt: string;
  updatedAt: string;
  backendId?: string;
  colors?: string[];
  colorVariants?: Array<{
    name: string;
    hexCode?: string;
    image: string;
  }>;
  // SEO Fields
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string;
  seoTags?: string[];
  slug?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  items: Array<{
    productId?: string | number;
    productName: string;
    quantity: number;
    price: number;
  }>;
  total: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  createdAt: string;
  shippingAddress: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone?: string;
  totalOrders: number;
  totalSpent: number;
  joinedAt: string;
  status: 'active' | 'inactive';
}
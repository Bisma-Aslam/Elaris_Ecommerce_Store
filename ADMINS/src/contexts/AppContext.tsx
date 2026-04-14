import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { allProducts as seededProducts } from '../data/products';
import { Product, Order, Customer } from '../types';
import {
  fetchProducts,
  createProduct as createProductRequest,
  updateProduct as updateProductRequest,
  deleteProduct as deleteProductRequest,
  fetchOrders as fetchOrdersRequest,
  updateOrderStatus as updateOrderStatusRequest,
  API_ORIGIN,
} from '../services/api';
import { slugify, buildSeoDescription, buildSeoKeywords } from '../utils/seo';

const FALLBACK_IMAGE = 'https://via.placeholder.com/600x600.png?text=Elaris+Jewelry';

const toNumber = (value: unknown, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const toBoolean = (value: unknown, fallback = false) => {
  if (value === undefined || value === null) return fallback;
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') {
    const lowered = value.trim().toLowerCase();
    if (['true', '1', 'yes', 'on'].includes(lowered)) return true;
    if (['false', '0', 'no', 'off'].includes(lowered)) return false;
  }
  return fallback;
};

const ensureCategoryValue = (value?: string) => value?.trim().toLowerCase() || '';

const resolveAssetBaseUrl = () => {
  if (API_ORIGIN) return API_ORIGIN;
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  return 'http://localhost:5000';
};

const assetBaseUrl = resolveAssetBaseUrl();

const resolveImageUrl = (value?: string) => {
  if (!value) return '';
  if (/^https?:/i.test(value)) return value;
  const normalised = value.startsWith('/') ? value : `/${value}`;
  return `${assetBaseUrl}${normalised}`;
};

const createFrontendId = (mongoId?: string) => {
  if (!mongoId) return Date.now();
  const tail = mongoId.slice(-6);
  const parsed = parseInt(tail, 16);
  if (Number.isFinite(parsed)) {
    return 100000 + parsed;
  }
  return Date.now();
};

type ColorVariantInput = {
  name: string;
  hexCode?: string;
  imageFile?: File | null;
  image?: string;
};

type NormalisedColorVariant = {
  name: string;
  hexCode?: string;
  image: string;
};

const normaliseBackendProduct = (raw: any): Product => {
  const stock = toNumber(raw?.stock, 0);
  const imageCandidates: string[] = [];
  if (Array.isArray(raw?.images)) {
    imageCandidates.push(...raw.images);
  }
  if (raw?.image) {
    imageCandidates.unshift(raw.image);
  }

  const resolvedImages = imageCandidates.map((img) => resolveImageUrl(img)).filter(Boolean);

  const colourVariants: NormalisedColorVariant[] = Array.isArray(raw?.colorVariants)
    ? raw.colorVariants
        .map((variant: any) => {
          const name = typeof variant?.name === 'string' ? variant.name.trim() : '';
          const image = resolveImageUrl(variant?.image);
          if (!name || !image) return null;
          const mapped: NormalisedColorVariant = {
            name,
            hexCode:
              typeof variant?.hexCode === 'string' && variant.hexCode.trim()
                ? variant.hexCode.trim()
                : undefined,
            image,
          };
          return mapped;
        })
        .filter((variant: NormalisedColorVariant | null): variant is NormalisedColorVariant => Boolean(variant))
    : [];

  const createdAt = raw?.createdAt ? new Date(raw.createdAt).toISOString() : new Date().toISOString();
  const updatedAt = raw?.updatedAt ? new Date(raw.updatedAt).toISOString() : createdAt;

  const derivedColors = Array.isArray(raw?.colors)
    ? raw.colors.map((entry: any) => String(entry)).filter(Boolean)
  : colourVariants.length
    ? colourVariants.map((variant: NormalisedColorVariant) => variant.name)
        : undefined;

  return {
    id: createFrontendId(raw?._id),
    backendId: raw?._id,
    name: raw?.name ?? 'Untitled Product',
    price: toNumber(raw?.price, 0),
    originalPrice:
      raw?.originalPrice !== undefined
        ? (() => {
            const value = Number(raw.originalPrice);
            return Number.isFinite(value) ? value : undefined;
          })()
        : undefined,
    image: resolvedImages[0] || resolveImageUrl(raw?.imageUrl) || FALLBACK_IMAGE,
    images: resolvedImages.length ? resolvedImages : undefined,
  imageAlt: raw?.imageAlt ?? raw?.name,
    rating: toNumber(raw?.rating, 4.5),
    reviews: toNumber(raw?.reviews, 0),
    isNew: toBoolean(raw?.isNew, false),
    isBestSeller: toBoolean(raw?.isBestSeller, false),
    category: ensureCategoryValue(raw?.category) || 'misc',
    subCategory: ensureCategoryValue(raw?.subCategory || raw?.sub_category || 'all'),
    description: raw?.description ?? '',
    inStock: toBoolean(raw?.inStock, stock > 0),
    quantity: raw?.quantity,
    stock,
    status: (raw?.status as Product['status']) ?? (stock > 0 ? 'active' : 'out_of_stock'),
    createdAt,
    updatedAt,
    slug: raw?.slug || slugify(raw?.name),
    seoTitle:
      raw?.seoTitle ||
      (raw?.name ? `${raw.name} | Admin Preview` : undefined),
    seoDescription:
      raw?.seoDescription ||
      buildSeoDescription(raw?.description),
    seoKeywords: buildSeoKeywords(raw?.seoKeywords, [raw?.category, raw?.subCategory, raw?.name]),
    seoTags: Array.isArray(raw?.seoTags)
      ? raw.seoTags.map((tag: any) => String(tag)).filter(Boolean)
      : undefined,
    colorVariants: colourVariants.length ? colourVariants : undefined,
    colors: derivedColors && derivedColors.length ? derivedColors : undefined,
  };
};

const formatOrderShippingAddress = (raw: any): string => {
  if (!raw || typeof raw !== 'object') return '—';
  const parts = [raw.line1, raw.line2, raw.city, raw.state, raw.postalCode]
    .map((value) => (typeof value === 'string' ? value.trim() : ''))
    .filter(Boolean);
  if (raw.country) {
    parts.push(String(raw.country));
  }
  return parts.length ? parts.join(', ') : '—';
};

const normaliseBackendOrder = (raw: any): Order => {
  const items = Array.isArray(raw?.items)
    ? raw.items.map((item: any) => ({
        productId: item?.productId ?? item?._id ?? item?.productSlug,
        productName: item?.productName ?? 'Item',
        quantity: toNumber(item?.quantity, 1),
        price: toNumber(item?.price, 0),
      }))
    : [];

  const customerFirst = raw?.customer?.firstName ?? '';
  const customerLast = raw?.customer?.lastName ?? '';
  const customerName = `${customerFirst} ${customerLast}`.trim() || raw?.customer?.email || 'Customer';

  return {
    id: raw?._id ?? raw?.id ?? raw?.orderNumber ?? String(Date.now()),
    orderNumber: raw?.orderNumber ?? raw?._id ?? 'N/A',
    customerName,
    customerEmail: raw?.customer?.email ?? 'customer@example.com',
    items,
    total: Number(raw?.pricing?.total ?? raw?.pricing?.grandTotal ?? 0),
    status: (raw?.status as Order['status']) ?? 'pending',
    createdAt: raw?.createdAt ?? new Date().toISOString(),
    shippingAddress: formatOrderShippingAddress(raw?.shippingAddress),
  };
};

const buildProductFormData = (input: Partial<CreateProductInput>) => {
  const formData = new FormData();
  const appendValue = (key: string, value: unknown) => {
    if (value === undefined || value === null || value === '') return;
    if (value instanceof File) {
      formData.append(key, value);
    } else if (Array.isArray(value)) {
      formData.append(key, JSON.stringify(value));
    } else {
      formData.append(key, String(value));
    }
  };

  appendValue('name', input.name);
  appendValue('description', input.description);
  appendValue('price', input.price);
  if (input.originalPrice !== undefined) appendValue('originalPrice', input.originalPrice);
  appendValue('category', ensureCategoryValue(input.category));
  appendValue('subCategory', ensureCategoryValue(input.subCategory));
  if (input.stock !== undefined) appendValue('stock', input.stock);
  if (input.status) appendValue('status', input.status);
  if (input.rating !== undefined) appendValue('rating', input.rating);
  if (input.reviews !== undefined) appendValue('reviews', input.reviews);
  if (input.isNew !== undefined) appendValue('isNew', input.isNew ? 'true' : 'false');
  if (input.isBestSeller !== undefined) appendValue('isBestSeller', input.isBestSeller ? 'true' : 'false');
  if (input.inStock !== undefined) appendValue('inStock', input.inStock ? 'true' : 'false');
  if (input.image) appendValue('image', input.image);
  if (input.imageUrl) appendValue('imageUrl', input.imageUrl);
  if (input.imageFile instanceof File) formData.append('images', input.imageFile);
  appendValue('slug', input.slug);
  appendValue('imageAlt', input.imageAlt);
  appendValue('seoTitle', input.seoTitle);
  appendValue('seoDescription', input.seoDescription);
  appendValue('seoKeywords', input.seoKeywords);
  if (Array.isArray(input.seoTags) && input.seoTags.length) {
    appendValue('seoTags', input.seoTags);
  }
  if (Array.isArray(input.colorVariants) && input.colorVariants.length) {
    const metadata: Array<{ name: string; hexCode?: string; imageIndex?: number; image?: string }> = [];
    let imageIndex = 0;
    input.colorVariants.forEach((variant) => {
      if (!variant?.name) return;
      const entry: { name: string; hexCode?: string; imageIndex?: number; image?: string } = {
        name: variant.name,
      };
      if (variant.hexCode) entry.hexCode = variant.hexCode;
      if (variant.imageFile instanceof File) {
        formData.append('variantImages', variant.imageFile);
        entry.imageIndex = imageIndex++;
      } else if (variant.image) {
        entry.image = variant.image;
      }
      metadata.push(entry);
    });
    if (metadata.length) {
      appendValue('colorVariants', metadata);
    }
  }

  return formData;
};

type BaseProductInput = {
  name: string;
  price: number;
  originalPrice?: number;
  category: string;
  subCategory?: string;
  description?: string;
  stock: number;
  status?: 'active' | 'inactive' | 'out_of_stock' | 'draft';
  isNew: boolean;
  isBestSeller: boolean;
  inStock: boolean;
  rating: number;
  reviews: number;
  image?: string;
  imageUrl?: string;
  imageFile?: File | null;
  colors?: string[];
};

type SeoProductFields = {
  slug: string;
  imageAlt?: string;
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string;
  seoTags?: string[];
  colorVariants?: ColorVariantInput[];
};

export type CreateProductInput = BaseProductInput & SeoProductFields;
export type UpdateProductInput = Partial<BaseProductInput & SeoProductFields>;

interface AppContextType {
  products: Product[];
  addProduct: (input: CreateProductInput) => Promise<Product | null>;
  updateProduct: (productId: number, updates: UpdateProductInput) => Promise<Product | null>;
  deleteProduct: (productId: number) => Promise<void>;
  refreshProducts: () => Promise<boolean>;
  isSyncingProducts: boolean;
  orders: Order[];
  updateOrderStatus: (orderId: string, status: Order['status']) => void;
  customers: Customer[];
  totalRevenue: number;
  totalOrders: number;
  totalProducts: number;
  totalCustomers: number;
  currentPage: string;
  setCurrentPage: (page: string) => void;
  selectedProductForEdit: Product | null;
  setSelectedProductForEdit: (product: Product | null) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedCategory: string;
  setSelectedCategory: (category: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

type CustomerAggregation = Customer & { hasActiveOrder: boolean };

const normaliseCustomerName = (name?: string, email?: string) => {
  const trimmed = typeof name === 'string' ? name.trim() : '';
  if (trimmed) return trimmed;
  if (email) {
    const [prefix] = email.split('@');
    return prefix ? prefix.replace(/[._-]+/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase()) : 'Customer';
  }
  return 'Customer';
};

const buildCustomersFromOrders = (orders: Order[]): Customer[] => {
  const map = new Map<string, CustomerAggregation>();

  orders.forEach((order) => {
    const email = (order.customerEmail || '').trim().toLowerCase();
    if (!email) return;
    const existing = map.get(email);
    const isActiveOrder = order.status !== 'cancelled';

    if (existing) {
      existing.totalOrders += 1;
      existing.totalSpent += order.total;
      if (new Date(order.createdAt).getTime() < new Date(existing.joinedAt).getTime()) {
        existing.joinedAt = order.createdAt;
      }
      existing.hasActiveOrder = existing.hasActiveOrder || isActiveOrder;
    } else {
      map.set(email, {
        id: email,
        name: normaliseCustomerName(order.customerName, order.customerEmail),
        email: order.customerEmail || email,
        phone: undefined,
        totalOrders: 1,
        totalSpent: order.total,
        joinedAt: order.createdAt,
        status: isActiveOrder ? 'active' : 'inactive',
        hasActiveOrder: isActiveOrder,
      });
    }
  });

  return Array.from(map.values())
    .map(({ hasActiveOrder, ...customer }) => ({
      ...customer,
      status: hasActiveOrder ? ('active' as const) : ('inactive' as const),
    }))
    .sort((a, b) => new Date(b.joinedAt).getTime() - new Date(a.joinedAt).getTime());
};

export function AppProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(() =>
    seededProducts.map((product) => ({
      ...product,
      colors: product.colors ?? [],
    }))
  );
  const [orders, setOrders] = useState<Order[]>([]);
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [selectedProductForEdit, setSelectedProductForEdit] = useState<Product | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [isSyncingProducts, setIsSyncingProducts] = useState(false);

  const productsRef = useRef<Product[]>(products);
  useEffect(() => {
    productsRef.current = products;
  }, [products]);

  const syncOrders = useCallback(async () => {
    try {
      const response = await fetchOrdersRequest();
      const backendOrders = Array.isArray(response?.data)
        ? response.data.map(normaliseBackendOrder)
        : [];
      setOrders(backendOrders);
    } catch (error) {
      console.error('[Admin] Failed to fetch orders', error);
    }
  }, []);

  useEffect(() => {
    syncOrders();
  }, [syncOrders]);

  const refreshProducts = useCallback(async () => {
    setIsSyncingProducts(true);
    try {
      const response = await fetchProducts();
      const backendProducts = Array.isArray(response?.data)
        ? response.data.map(normaliseBackendProduct)
        : [];
      setProducts((prev) => {
        const staticProducts = prev.filter((product) => !product.backendId);
        return [...staticProducts, ...backendProducts];
      });
      return true;
    } catch (error) {
      console.error('[Admin] Failed to fetch products', error);
      return false;
    } finally {
      setIsSyncingProducts(false);
    }
  }, []);

  useEffect(() => {
    refreshProducts();
  }, [refreshProducts]);

  const addProduct = useCallback(async (input: CreateProductInput) => {
    try {
      const payload: CreateProductInput = {
        ...input,
        category: ensureCategoryValue(input.category),
        subCategory: ensureCategoryValue(input.subCategory),
        status: input.status ?? (input.stock > 0 ? 'active' : 'out_of_stock'),
      };

      const formData = buildProductFormData(payload);
      const response = await createProductRequest(formData);
      const created = normaliseBackendProduct(response?.data);
      setProducts((prev) => [...prev, created]);
      return created;
    } catch (error) {
      console.error('[Admin] Failed to create product', error);
      throw error;
    }
  }, []);

  const updateProduct = useCallback(async (productId: number, updates: UpdateProductInput) => {
    const current = productsRef.current.find((product) => product.id === productId);
    if (!current) {
      console.warn('[Admin] Attempted to update unknown product', productId);
      return null;
    }

    const normalisedUpdates: UpdateProductInput = {
      ...updates,
      category: updates.category ? ensureCategoryValue(updates.category) : undefined,
      subCategory: updates.subCategory ? ensureCategoryValue(updates.subCategory) : undefined,
    };

    if (!current.backendId) {
      const derivedColorVariants: NormalisedColorVariant[] | undefined = Array.isArray(normalisedUpdates.colorVariants)
        ? normalisedUpdates.colorVariants
            .map((variant: ColorVariantInput) => {
              if (!variant?.name) return null;
              const imageSource =
                typeof variant.image === 'string' && variant.image
                  ? variant.image
                  : variant.imageFile instanceof File
                    ? URL.createObjectURL(variant.imageFile)
                    : undefined;
              if (!imageSource) return null;
              const mapped: NormalisedColorVariant = {
                name: variant.name,
                hexCode: variant.hexCode,
                image: imageSource,
              };
              return mapped;
            })
            .filter((variant: NormalisedColorVariant | null): variant is NormalisedColorVariant => Boolean(variant))
        : current.colorVariants;

      const derivedSeoTags =
        normalisedUpdates.seoTags !== undefined ? normalisedUpdates.seoTags : current.seoTags;

      const merged: Product = {
        ...current,
        ...normalisedUpdates,
        price: normalisedUpdates.price ?? current.price,
        originalPrice:
          normalisedUpdates.originalPrice !== undefined
            ? normalisedUpdates.originalPrice
            : current.originalPrice,
        category: normalisedUpdates.category ?? current.category,
        subCategory: normalisedUpdates.subCategory ?? current.subCategory,
        stock: normalisedUpdates.stock ?? current.stock,
        inStock:
          normalisedUpdates.inStock !== undefined
            ? normalisedUpdates.inStock
            : normalisedUpdates.stock !== undefined
              ? normalisedUpdates.stock > 0
              : current.inStock,
        status:
          normalisedUpdates.status ??
          (normalisedUpdates.stock !== undefined
            ? normalisedUpdates.stock > 0
              ? 'active'
              : 'out_of_stock'
            : current.status),
        rating: normalisedUpdates.rating ?? current.rating,
        reviews: normalisedUpdates.reviews ?? current.reviews,
        description: normalisedUpdates.description ?? current.description,
        image:
          normalisedUpdates.image ??
          normalisedUpdates.imageUrl ??
          (normalisedUpdates.imageFile instanceof File
            ? URL.createObjectURL(normalisedUpdates.imageFile)
            : current.image),
        imageAlt: normalisedUpdates.imageAlt ?? current.imageAlt,
        seoTitle: normalisedUpdates.seoTitle ?? current.seoTitle,
        seoDescription: normalisedUpdates.seoDescription ?? current.seoDescription,
        seoKeywords: normalisedUpdates.seoKeywords ?? current.seoKeywords,
        seoTags: derivedSeoTags,
  colorVariants: derivedColorVariants,
        colors: normalisedUpdates.colors ?? current.colors,
        updatedAt: new Date().toISOString(),
      };

      setProducts((prev) => prev.map((product) => (product.id === productId ? merged : product)));
      return merged;
    }

    try {
      const formData = buildProductFormData(normalisedUpdates);
      const response = await updateProductRequest(current.backendId, formData);
      const updated = normaliseBackendProduct(response?.data);
      setProducts((prev) => prev.map((product) => (product.id === productId ? updated : product)));
      return updated;
    } catch (error) {
      console.error('[Admin] Failed to update product', error);
      throw error;
    }
  }, []);

  const deleteProduct = useCallback(async (productId: number) => {
    const current = productsRef.current.find((product) => product.id === productId);
    if (!current) {
      console.warn('[Admin] Attempted to delete unknown product', productId);
      return;
    }

    if (current.backendId) {
      try {
        await deleteProductRequest(current.backendId);
      } catch (error) {
        console.error('[Admin] Failed to delete product', error);
        throw error;
      }
    }

    setProducts((prev) => prev.filter((product) => product.id !== productId));
  }, []);

  const updateOrderStatus = useCallback(async (orderId: string, status: Order['status']) => {
    try {
      const response = await updateOrderStatusRequest(orderId, { status });
      const updatedOrder = normaliseBackendOrder(response?.data);
      setOrders((prev) => prev.map((order) => (order.id === orderId ? updatedOrder : order)));
    } catch (error) {
      console.error('[Admin] Failed to update order status', error);
    }
  }, []);

  const customers = useMemo(() => buildCustomersFromOrders(orders), [orders]);

  const totalRevenue = orders
    .filter((order) => order.status !== 'cancelled')
    .reduce((sum, order) => sum + order.total, 0);
  const totalOrders = orders.length;
  const backendProductCount = products.filter((product) => Boolean(product.backendId)).length;
  const totalProducts = backendProductCount || products.length;
  const totalCustomers = customers.length;

  return (
    <AppContext.Provider
      value={{
        products,
        addProduct,
        updateProduct,
        deleteProduct,
        refreshProducts,
        isSyncingProducts,
        orders,
        updateOrderStatus,
        customers,
        totalRevenue,
        totalOrders,
        totalProducts,
        totalCustomers,
        currentPage,
        setCurrentPage,
        selectedProductForEdit,
        setSelectedProductForEdit,
        searchQuery,
        setSearchQuery,
        selectedCategory,
        setSelectedCategory,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
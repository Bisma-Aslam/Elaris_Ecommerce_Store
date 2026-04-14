import React, {
  createContext,
  useContext,
  useReducer,
  ReactNode,
  useEffect,
  useState,
  useCallback,
  useMemo,
} from 'react';
import type { CustomerOrder, Product } from '../types';
import { seedProducts } from '../data/products';
import { fetchProducts as fetchProductsRequest, API_BASE, API_ORIGIN } from '../services/api';
import { buildSeoDescription, buildSeoKeywords, slugify } from '../utils/seo';
import { DEFAULT_METADATA } from '../seo/metadata';

export interface CartItem extends Product {
  cartQuantity: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  isLoggedIn: boolean;
}

interface AppState {
  cart: CartItem[];
  wishlist: Product[];
  user: User | null;
  searchQuery: string;
  currentCategory: string;
  currentSubCategory: string;
  isSearchOpen: boolean;
  isCartOpen: boolean;
}

type AppAction =
  | { type: 'ADD_TO_CART'; payload: Product }
  | { type: 'REMOVE_FROM_CART'; payload: number }
  | { type: 'UPDATE_CART_QUANTITY'; payload: { id: number; quantity: number } }
  | { type: 'CLEAR_CART' }
  | { type: 'ADD_TO_WISHLIST'; payload: Product }
  | { type: 'REMOVE_FROM_WISHLIST'; payload: number }
  | { type: 'SET_SEARCH_QUERY'; payload: string }
  | { type: 'SET_CATEGORY'; payload: string }
  | { type: 'SET_SUBCATEGORY'; payload: string }
  | { type: 'TOGGLE_SEARCH' }
  | { type: 'TOGGLE_CART' }
  | { type: 'LOGIN_USER'; payload: User }
  | { type: 'LOGOUT_USER' };

const backendApiBase = API_BASE;

const assetBaseUrl = (() => {
  const fallback = 'http://localhost:5000';
  if (API_ORIGIN) return API_ORIGIN;
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  return fallback;
})();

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

const SUBCATEGORY_ALIASES: Record<string, string> = {
  'all': 'all',
  'wedding rings': 'wedding',
  'wedding bands': 'wedding',
  'engagement rings': 'engagement',
  'promise rings': 'promise',
  'fashion rings': 'cocktail',
  'statement rings': 'cocktail',
  'cocktail rings': 'cocktail',
  'vintage rings': 'vintage',
  'pendant necklaces': 'pendant',
  'chain necklaces': 'chains',
  'chokers': 'statement',
  'statement necklaces': 'statement',
  'diamond necklaces': 'diamond',
  'pearl necklaces': 'pearl',
  'stud earrings': 'studs',
  'hoop earrings': 'hoops',
  'drop earrings': 'drops',
  'chandelier earrings': 'chandelier',
  'vintage earrings': 'vintage',
  'chain bracelets': 'chains',
  'chain bracelet': 'chains',
  'bangle bracelets': 'bangles',
  'bangle sets': 'bangles',
  'charm bracelets': 'charm',
  'cuff bracelets': 'cuff',
  'pearl bracelets': 'pearl',
  'tennis bracelets': 'tennis',
};

const ensureSubCategoryValue = (value?: string) => {
  const normalised = ensureCategoryValue(value);
  if (!normalised) return 'all';
  return SUBCATEGORY_ALIASES[normalised] || normalised;
};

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

  const colorVariants = Array.isArray(raw?.colorVariants)
    ? raw.colorVariants
        .map((variant: any) => {
          const name = typeof variant?.name === 'string' ? variant.name.trim() : '';
          const image = resolveImageUrl(variant?.image);
          if (!name || !image) return null;
          const hexCode =
            typeof variant?.hexCode === 'string' && variant.hexCode.trim()
              ? variant.hexCode.trim()
              : undefined;
          return {
            name,
            hexCode,
            image,
          };
        })
        .filter(Boolean)
    : undefined;

  const category = ensureCategoryValue(raw?.category) || 'misc';
  const subCategory = ensureSubCategoryValue(raw?.subCategory || raw?.sub_category || 'all');

  return {
    id: createFrontendId(raw?._id),
    backendId: raw?._id,
    name: raw?.name ?? 'Untitled Product',
    price: toNumber(raw?.price, 0),
    originalPrice:
      raw?.originalPrice !== undefined && raw?.originalPrice !== null
        ? toNumber(raw.originalPrice, 0)
        : null,
    image: resolvedImages[0] || FALLBACK_IMAGE,
    images: resolvedImages,
    rating: toNumber(raw?.rating, 4.5),
    reviews: toNumber(raw?.reviews, 0),
    isNew: toBoolean(raw?.isNew, false),
    isBestSeller: toBoolean(raw?.isBestSeller, false),
  category,
  subCategory,
    description: raw?.description ?? '',
    inStock: toBoolean(raw?.inStock, stock > 0),
    quantity: raw?.quantity !== undefined ? toNumber(raw.quantity, 0) : undefined,
    colorVariants,
    slug: raw?.slug || slugify(raw?.name),
    imageAlt: raw?.imageAlt ?? raw?.name ?? undefined,
    seoTitle:
      raw?.seoTitle ||
      (raw?.name ? `${raw.name} | ${DEFAULT_METADATA.siteName}` : DEFAULT_METADATA.title),
    seoDescription:
      raw?.seoDescription ||
      buildSeoDescription(raw?.description, DEFAULT_METADATA.description),
  seoKeywords: buildSeoKeywords(raw?.seoKeywords, [category, subCategory, raw?.name]),
    seoTags: Array.isArray(raw?.seoTags)
      ? raw.seoTags.map((tag: any) => String(tag).trim()).filter(Boolean)
      : undefined,
    createdAt: raw?.createdAt,
    updatedAt: raw?.updatedAt,
  };
};

const initialState: AppState = {
  cart: [],
  wishlist: [],
  user: null,
  searchQuery: '',
  currentCategory: 'all',
  currentSubCategory: 'all',
  isSearchOpen: false,
  isCartOpen: false,
};

interface AppContextValue {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  products: Product[];
  isLoadingProducts: boolean;
  productsError: string | null;
  refreshProducts: () => Promise<void>;
  recentOrder?: CustomerOrder | null;
  setRecentOrder: (order: CustomerOrder | null) => void;
}

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'ADD_TO_CART':
      const existingItem = state.cart.find(item => item.id === action.payload.id);
      if (existingItem) {
        return {
          ...state,
          cart: state.cart.map(item =>
            item.id === action.payload.id
              ? { ...item, cartQuantity: item.cartQuantity + 1 }
              : item
          ),
        };
      } else {
        return {
          ...state,
          cart: [...state.cart, { ...action.payload, cartQuantity: 1 }],
        };
      }

    case 'REMOVE_FROM_CART':
      return {
        ...state,
        cart: state.cart.filter(item => item.id !== action.payload),
      };

    case 'UPDATE_CART_QUANTITY':
      return {
        ...state,
        cart: state.cart.map(item =>
          item.id === action.payload.id
            ? { ...item, cartQuantity: action.payload.quantity }
            : item
        ),
      };

    case 'CLEAR_CART':
      return {
        ...state,
        cart: [],
      };

    case 'ADD_TO_WISHLIST':
      const isInWishlist = state.wishlist.some(item => item.id === action.payload.id);
      if (!isInWishlist) {
        return {
          ...state,
          wishlist: [...state.wishlist, action.payload],
        };
      }
      return state;

    case 'REMOVE_FROM_WISHLIST':
      return {
        ...state,
        wishlist: state.wishlist.filter(item => item.id !== action.payload),
      };

    case 'SET_SEARCH_QUERY':
      return {
        ...state,
        searchQuery: action.payload,
      };

    case 'SET_CATEGORY':
      return {
        ...state,
        currentCategory: action.payload,
        currentSubCategory: 'all',
      };

    case 'SET_SUBCATEGORY':
      return {
        ...state,
        currentSubCategory: action.payload,
      };

    case 'TOGGLE_SEARCH':
      return {
        ...state,
        isSearchOpen: !state.isSearchOpen,
      };

    case 'TOGGLE_CART':
      return {
        ...state,
        isCartOpen: !state.isCartOpen,
      };

    case 'LOGIN_USER':
      return {
        ...state,
        user: action.payload,
      };

    case 'LOGOUT_USER':
      return {
        ...state,
        user: null,
      };

    default:
      return state;
  }
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const [backendProducts, setBackendProducts] = useState<Product[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(false);
  const [productsError, setProductsError] = useState<string | null>(null);
  const [recentOrder, setRecentOrder] = useState<CustomerOrder | null>(null);

  const refreshProducts = useCallback(async () => {
    setIsLoadingProducts(true);
    setProductsError(null);
    try {
      const response = await fetchProductsRequest();
      const payload = Array.isArray(response?.data) ? response.data : [];
      const normalised = payload.map((item: any) => normaliseBackendProduct(item));
      setBackendProducts(normalised);
    } catch (error) {
      console.error('[Storefront] Failed to fetch products', error);
      setProductsError('Unable to load live products. Showing curated collection instead.');
    } finally {
      setIsLoadingProducts(false);
    }
  }, []);

  useEffect(() => {
    refreshProducts().catch(() => {
      /* error handled and surfaced above */
    });
  }, [refreshProducts]);

  const products = useMemo(() => {
    if (!backendProducts.length) {
      return seedProducts;
    }

    const sortedBackend = [...backendProducts].sort((a, b) => {
      const aTime = a?.createdAt ? new Date(a.createdAt).getTime() : 0;
      const bTime = b?.createdAt ? new Date(b.createdAt).getTime() : 0;
      return bTime - aTime;
    });

    const backendIds = new Set(sortedBackend.map((product) => product.id));
    const curated = seedProducts.filter((product) => !backendIds.has(product.id));

    return [...sortedBackend, ...curated];
  }, [backendProducts]);

  return (
    <AppContext.Provider
      value={{
        state,
        dispatch,
        products,
        isLoadingProducts,
        productsError,
        refreshProducts,
        recentOrder,
        setRecentOrder,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
}
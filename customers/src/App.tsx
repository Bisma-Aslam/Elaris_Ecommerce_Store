import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppProvider, useAppContext } from './contexts/AppContext';
import { HelmetProvider } from 'react-helmet-async';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { FeaturedProducts } from './components/FeaturedProducts';
import { ProductGrid } from './components/ProductGrid';
import { Testimonials } from './components/Testimonials';
import { Newsletter } from './components/Newsletter';
import { Footer } from './components/Footer';
import { RingsPage } from './components/RingsPage';
import { NecklacesPage } from './components/NecklacesPage';
import { EarringsPage } from './components/EarringsPage';
import { BraceletsPage } from './components/BraceletsPage';
import { CollectionsPage } from './components/CollectionsPage';
import { WishlistPage } from './components/WishlistPage';
import { CheckoutPage } from './components/CheckoutPage';
import { OrderConfirmationPage } from './components/OrderConfirmationPage';
import { SearchOverlay } from './components/SearchOverlay';
import { CartSidebar } from './components/CartSidebar';
import { ProductDetail, ProductDetailPage } from './components/ProductDetail';
import { Toaster } from './components/ui/sonner';
import { SEOHead } from './seo/SEOHead';
import { DEFAULT_METADATA, PAGE_METADATA } from './seo/metadata';
import { buildSeoDescription, buildSeoKeywords } from './utils/seo';
import type { CustomerOrder } from './types';

type CategoryKey = 'rings' | 'necklaces' | 'earrings' | 'bracelets';

type AppRoute =
  | { type: 'home' }
  | { type: 'category'; category: CategoryKey; subCategory?: string }
  | { type: 'collections' }
  | { type: 'wishlist' }
  | { type: 'checkout' }
  | { type: 'order-confirmation' }
  | { type: 'product'; slug: string };

type RouteSnapshot = {
  route: AppRoute;
  productSlug: string | null;
};

const DEFAULT_ROUTE: AppRoute = { type: 'home' };
const CATEGORY_KEYS: readonly CategoryKey[] = ['rings', 'necklaces', 'earrings', 'bracelets'] as const;
const SUBCATEGORY_ALL = 'all';

const isCategoryKey = (value: string | undefined): value is CategoryKey => {
  return !!value && CATEGORY_KEYS.includes(value as CategoryKey);
};

const decodeSegment = (segment: string | undefined): string => {
  if (!segment) return '';
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
};

const sanitizeCategorySegment = (segment: string | undefined): string => {
  return decodeSegment(segment).trim().toLowerCase();
};

const sanitizeSubCategory = (value: string | undefined): string => {
  const trimmed = sanitizeCategorySegment(value);
  return trimmed || SUBCATEGORY_ALL;
};

const sanitizeProductSlug = (value: string | null): string | null => {
  if (!value) return null;
  try {
    const decoded = decodeURIComponent(value);
    return decoded.trim() || null;
  } catch {
    return value.trim() || null;
  }
};

const parseLocation = (pathname: string, search: string): RouteSnapshot => {
  const rawPath = typeof pathname === 'string' ? pathname : '/';
  const segments = rawPath
    .replace(/\/{2,}/g, '/')
    .replace(/^\/+|\/+$/g, '')
    .split('/')
    .filter(Boolean)
    .map(segment => sanitizeCategorySegment(segment));

  const [first, second] = segments;
  const searchParams = new URLSearchParams(typeof search === 'string' ? search : '');
  const productSlug = sanitizeProductSlug(searchParams.get('product'));

  if (!first) {
    return { route: DEFAULT_ROUTE, productSlug };
  }

  if (first === 'products' && second) {
    const slug = sanitizeCategorySegment(second);
    return { route: { type: 'product', slug }, productSlug: slug };
  }

  if (isCategoryKey(first)) {
    const subCategory = sanitizeSubCategory(second);
    return { route: { type: 'category', category: first, subCategory }, productSlug };
  }

  if (first === 'collections') {
    return { route: { type: 'collections' }, productSlug };
  }

  if (first === 'wishlist') {
    return { route: { type: 'wishlist' }, productSlug };
  }

  if (first === 'checkout') {
    return { route: { type: 'checkout' }, productSlug };
  }

  if (first === 'order-confirmation') {
    return { route: { type: 'order-confirmation' }, productSlug };
  }

  return { route: DEFAULT_ROUTE, productSlug };
};

const normalizeSubCategoryForPath = (value: string | undefined): string => {
  return sanitizeSubCategory(value);
};

const routeToPath = (route: AppRoute): string => {
  switch (route.type) {
    case 'home':
      return '/';
    case 'collections':
      return '/collections';
    case 'wishlist':
      return '/wishlist';
    case 'checkout':
      return '/checkout';
    case 'order-confirmation':
      return '/order-confirmation';
    case 'product':
      return `/products/${encodeURIComponent(route.slug)}`;
    case 'category': {
      const subCategory = normalizeSubCategoryForPath(route.subCategory);
      return subCategory === SUBCATEGORY_ALL
        ? `/${route.category}`
        : `/${route.category}/${encodeURIComponent(subCategory)}`;
    }
    default:
      return '/';
  }
};

const formatTitleCase = (value: string): string => {
  return value
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map(fragment => fragment.charAt(0).toUpperCase() + fragment.slice(1))
    .join(' ');
};

const resolveCanonical = (route: AppRoute): string => {
  return routeToPath(route) || '/';
};

const buildPageSeo = (route: AppRoute): {
  title: string;
  description: string;
  keywords?: string;
  canonical: string;
} | null => {
  if (route.type === 'product') {
    return null;
  }

  const canonical = resolveCanonical(route);

  if (route.type === 'category') {
    const sanitizedSub = sanitizeSubCategory(route.subCategory);
    const isAll = sanitizedSub === SUBCATEGORY_ALL;
    const base = PAGE_METADATA[route.category] ?? PAGE_METADATA.home;
    if (isAll) {
      return {
        title: base.title,
        description: base.description,
        keywords: buildSeoKeywords(base.keywords),
        canonical,
      };
    }

    const subKey = `${route.category}/${sanitizedSub}`;
    const subMeta = PAGE_METADATA[subKey];
    if (subMeta) {
      return {
        title: subMeta.title,
        description: subMeta.description,
        keywords: buildSeoKeywords(subMeta.keywords),
        canonical,
      };
    }

    const categoryName = formatTitleCase(route.category);
    const subCategoryName = formatTitleCase(sanitizedSub);

    return {
      title: `${subCategoryName} ${categoryName} | ${DEFAULT_METADATA.siteName}`,
      description: buildSeoDescription(
        `${subCategoryName} ${categoryName} jewelry curated by ${DEFAULT_METADATA.siteName}.`,
        base.description
      ),
      keywords: buildSeoKeywords(base.keywords, [categoryName, subCategoryName, `${subCategoryName} ${categoryName}`]),
      canonical,
    };
  }

  const pageKey = route.type;
  const preset = PAGE_METADATA[pageKey as keyof typeof PAGE_METADATA];

  if (preset) {
    return {
      title: preset.title,
      description: preset.description,
      keywords: buildSeoKeywords(preset.keywords),
      canonical,
    };
  }

  return {
    title: DEFAULT_METADATA.title,
    description: DEFAULT_METADATA.description,
    keywords: buildSeoKeywords(DEFAULT_METADATA.keywords),
    canonical,
  };
};

const buildUrl = (route: AppRoute, productSlug: string | null): string => {
  const path = routeToPath(route);
  if (route.type === 'product') {
    return path;
  }
  if (!productSlug) {
    return path;
  }
  const params = new URLSearchParams();
  params.set('product', productSlug);
  return `${path}?${params.toString()}`;
};

type NavigateOptions = {
  productSlug?: string | null;
  replace?: boolean;
};

const routeToPageId = (route: AppRoute): string => {
  switch (route.type) {
    case 'home':
      return 'home';
    case 'category':
      return route.category;
    case 'collections':
      return 'collections';
    case 'wishlist':
      return 'wishlist';
    case 'checkout':
      return 'checkout';
    case 'order-confirmation':
      return 'order-confirmation';
    case 'product':
      return 'product';
    default:
      return 'home';
  }
};

const useHistoryRoute = (initialSnapshot?: RouteSnapshot) => {
  const getInitialSnapshot = useCallback<() => RouteSnapshot>(() => {
    if (typeof window === 'undefined') {
      return initialSnapshot ?? { route: DEFAULT_ROUTE, productSlug: null };
    }
    return parseLocation(window.location.pathname, window.location.search);
  }, [initialSnapshot]);

  const [snapshot, setSnapshot] = useState<RouteSnapshot>(getInitialSnapshot);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }
    const handlePopState = () => {
      setSnapshot(parseLocation(window.location.pathname, window.location.search));
    };
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  const navigate = useCallback(
    (nextRoute: AppRoute, options?: NavigateOptions) => {
      const desiredProductSlug =
        options?.productSlug === undefined ? snapshot.productSlug : options.productSlug;
      const normalizedProductSlug = desiredProductSlug ? desiredProductSlug : null;

      if (typeof window === 'undefined') {
        setSnapshot({ route: nextRoute, productSlug: normalizedProductSlug });
        return;
      }

      const nextUrl = buildUrl(nextRoute, normalizedProductSlug);
      const currentUrl = buildUrl(snapshot.route, snapshot.productSlug);
      const shouldReplace = options?.replace || nextUrl === currentUrl;

      if (shouldReplace) {
        window.history.replaceState(null, '', nextUrl);
      } else {
        window.history.pushState(null, '', nextUrl);
      }

      setSnapshot({ route: nextRoute, productSlug: normalizedProductSlug });
    },
    [snapshot]
  );

  return { route: snapshot.route, productSlug: snapshot.productSlug, navigate };
};

interface AppContentProps {
  initialSnapshot?: RouteSnapshot;
}

function AppContent({ initialSnapshot }: AppContentProps) {
  const { dispatch, products, recentOrder, setRecentOrder } = useAppContext();
  const { route, productSlug, navigate } = useHistoryRoute(initialSnapshot);
  const lastNonProductRouteRef = useRef<AppRoute>(DEFAULT_ROUTE);

  const currentPage = useMemo(() => routeToPageId(route), [route]);

  const pageSeo = useMemo(() => buildPageSeo(route), [route]);

  useEffect(() => {
    if (route.type !== 'product') {
      lastNonProductRouteRef.current = route;
    }
  }, [route]);

  const handleNavigate = useCallback(
    (page: string) => {
      switch (page) {
        case 'rings':
        case 'necklaces':
        case 'earrings':
        case 'bracelets':
          navigate({ type: 'category', category: page as CategoryKey, subCategory: SUBCATEGORY_ALL }, { productSlug: null });
          break;
        case 'collections':
          navigate({ type: 'collections' }, { productSlug: null });
          break;
        case 'wishlist':
          navigate({ type: 'wishlist' }, { productSlug: null });
          break;
        case 'checkout':
          navigate({ type: 'checkout' }, { productSlug: null });
          break;
        case 'home':
        default:
          navigate({ type: 'home' }, { productSlug: null });
          break;
      }
    },
    [navigate]
  );

  const handleViewProduct = useCallback(
    (productId: number) => {
      const product = products.find(item => item.id === productId);
      if (!product) {
        return;
      }
      const slug = product.slug || String(product.id ?? productId);
      if (route.type !== 'product') {
        lastNonProductRouteRef.current = route;
      }
      navigate({ type: 'product', slug }, { productSlug: slug });
    },
    [navigate, products, route]
  );

  const handleCloseProductDetail = useCallback(() => {
    const fallbackRoute = route.type === 'product' ? lastNonProductRouteRef.current : route;
    navigate(fallbackRoute, { productSlug: null, replace: true });
  }, [navigate, route]);

  const handleCheckout = useCallback(() => {
    navigate({ type: 'checkout' }, { productSlug: null });
  }, [navigate]);

  const handleCheckoutComplete = useCallback(
    (_order: CustomerOrder) => {
      navigate({ type: 'order-confirmation' }, { productSlug: null });
    },
    [navigate]
  );

  const handleNavigateToCart = useCallback(() => {
    dispatch({ type: 'TOGGLE_CART' });
  }, [dispatch]);

  const handleOrderConfirmationDone = useCallback(() => {
    setRecentOrder(null);
    handleNavigate('home');
  }, [handleNavigate, setRecentOrder]);

  const resolveSelectedSubCategory = useCallback(
    (category: CategoryKey) => {
      if (route.type === 'category' && route.category === category) {
        return sanitizeSubCategory(route.subCategory);
      }
      return SUBCATEGORY_ALL;
    },
    [route]
  );

  const handleSubCategoryChange = useCallback(
    (category: CategoryKey, next: string) => {
      const sanitized = sanitizeSubCategory(next);
      navigate({ type: 'category', category, subCategory: sanitized }, { productSlug: null });
    },
    [navigate]
  );

  const renderCategoryPage = (category: CategoryKey) => {
    const selectedSubCategory = resolveSelectedSubCategory(category);
    const pageProps = {
      onViewProduct: handleViewProduct,
      selectedSubCategory,
      onSubCategoryChange: (next: string) => handleSubCategoryChange(category, next),
    };

    switch (category) {
      case 'rings':
        return <RingsPage {...pageProps} />;
      case 'necklaces':
        return <NecklacesPage {...pageProps} />;
      case 'earrings':
        return <EarringsPage {...pageProps} />;
      case 'bracelets':
        return <BraceletsPage {...pageProps} />;
      default:
        return null;
    }
  };

  const renderCurrentPage = () => {
    if (route.type === 'category') {
      return renderCategoryPage(route.category);
    }

    switch (route.type) {
      case 'collections':
        return <CollectionsPage onViewProduct={handleViewProduct} onNavigate={handleNavigate} />;
      case 'wishlist':
        return <WishlistPage onViewProduct={handleViewProduct} />;
      case 'checkout':
        return (
          <CheckoutPage
            onBack={() => handleNavigate('home')}
            onComplete={handleCheckoutComplete}
          />
        );
      case 'order-confirmation':
        return (
          <OrderConfirmationPage
            order={recentOrder ?? null}
            onContinueShopping={handleOrderConfirmationDone}
          />
        );
      case 'product':
        return (
          <ProductDetailPage
            productSlug={route.slug}
            onClose={handleCloseProductDetail}
            onNavigateToCart={handleNavigateToCart}
          />
        );
      case 'home':
      default:
        return (
          <>
            <HeroSection onNavigate={handleNavigate} />
            <FeaturedProducts onViewProduct={handleViewProduct} />
            <ProductGrid onViewProduct={handleViewProduct} />
            <Testimonials />
            <Newsletter />
          </>
        );
    }
  };

  const shouldShowProductModal = route.type !== 'product' && Boolean(productSlug);

  return (
    <div className="min-h-screen bg-white">
      {pageSeo && (
        <SEOHead
          title={pageSeo.title}
          description={pageSeo.description}
          keywords={pageSeo.keywords}
          canonical={pageSeo.canonical}
          siteName={DEFAULT_METADATA.siteName}
        />
      )}
      <Header currentPage={currentPage} onNavigate={handleNavigate} />
      <main>
        {renderCurrentPage()}
      </main>
      <Footer onNavigate={handleNavigate} />
      
      {/* Overlays and Modals */}
      <SearchOverlay onSelectProduct={handleViewProduct} onNavigate={handleNavigate} />
      <CartSidebar onCheckout={handleCheckout} />
      <ProductDetail
        productSlug={shouldShowProductModal ? productSlug : null}
        isOpen={shouldShowProductModal}
        onClose={handleCloseProductDetail}
        onNavigateToCart={handleNavigateToCart}
      />
      <Toaster />
    </div>
  );
}

export type AppProps = {
  initialSnapshot?: RouteSnapshot;
};

export default function App({ initialSnapshot }: AppProps = {}) {
  return (
    <HelmetProvider>
      <AppProvider>
        <AppContent initialSnapshot={initialSnapshot} />
      </AppProvider>
    </HelmetProvider>
  );
}
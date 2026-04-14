import { useState, useEffect, useMemo, useCallback } from 'react';
import DOMPurify from 'dompurify';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Badge } from './ui/badge';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { useAppContext } from '../contexts/AppContext';
import { Heart, Star, ShoppingBag, Check, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { SEOHead } from '../seo/SEOHead';
import { buildSeoDescription } from '../utils/seo';
import { DEFAULT_METADATA } from '../seo/metadata';

interface ProductDetailProps {
  productSlug: string | null;
  isOpen: boolean;
  onClose: () => void;
  onNavigateToCart?: () => void;
}

type ProductDetailLayout = 'modal' | 'page';

const useProductDetailState = (productSlug: string | null, isActive: boolean) => {
  const { state, dispatch, products } = useAppContext();
  const [quantity, setQuantity] = useState(1);
  const [selectedColorIndex, setSelectedColorIndex] = useState(0);

  const product = useMemo(() => {
    if (!productSlug) return null;
    return products.find(item => item.slug === productSlug) ?? null;
  }, [productSlug, products]);

  useEffect(() => {
    setQuantity(1);
    setSelectedColorIndex(0);
  }, [product?.id]);

  useEffect(() => {
    if (!product || !isActive) return;
    const variantCount = product.colorVariants?.length ?? 0;
    if (variantCount > 0 && selectedColorIndex >= variantCount) {
      setSelectedColorIndex(0);
    }
  }, [isActive, product, selectedColorIndex]);

  const sanitizedDescription = useMemo(() => {
    if (!product?.description) return '';
    return DOMPurify.sanitize(product.description);
  }, [product?.description]);

  const currentImage = useMemo(() => {
    if (!product) return '';
    if (product.colorVariants && product.colorVariants.length > 0) {
      return product.colorVariants[selectedColorIndex]?.image || product.image || '';
    }
    return product.image || '';
  }, [product, selectedColorIndex]);

  const isInWishlist = useMemo(() => {
    if (!product) return false;
    return state.wishlist.some(item => item.id === product.id);
  }, [product, state.wishlist]);

  const isInCart = useMemo(() => {
    if (!product) return false;
    return state.cart.some(item => item.id === product.id);
  }, [product, state.cart]);

  const cartCount = useMemo(() => {
    if (!product) return 0;
    return state.cart.filter(item => item.id === product.id).length;
  }, [product, state.cart]);

  const handleAddToCart = useCallback(() => {
    if (!product) return;
    for (let i = 0; i < quantity; i++) {
      dispatch({ type: 'ADD_TO_CART', payload: product });
    }
    toast.success(`Added ${product.name} to cart!`);
  }, [dispatch, product, quantity]);

  const handleToggleWishlist = useCallback(() => {
    if (!product) return;
    if (isInWishlist) {
      dispatch({ type: 'REMOVE_FROM_WISHLIST', payload: product.id });
      toast.success('Removed from wishlist');
    } else {
      dispatch({ type: 'ADD_TO_WISHLIST', payload: product });
      toast.success('Added to wishlist!');
    }
  }, [dispatch, isInWishlist, product]);

  return {
    product,
    quantity,
    setQuantity,
    selectedColorIndex,
    setSelectedColorIndex,
    sanitizedDescription,
    currentImage,
    isInWishlist,
    isInCart,
    cartCount,
    handleAddToCart,
    handleToggleWishlist,
  };
};

type ProductDetailState = ReturnType<typeof useProductDetailState>;

interface ProductDetailBodyProps {
  layout: ProductDetailLayout;
  onClose?: () => void;
  onNavigateToCart?: () => void;
  state: ProductDetailState;
}

function ProductDetailBody({ layout, onClose, onNavigateToCart, state }: ProductDetailBodyProps) {
  const {
    product,
    quantity,
    setQuantity,
    selectedColorIndex,
    setSelectedColorIndex,
    sanitizedDescription,
    currentImage,
    isInWishlist,
    isInCart,
    cartCount,
    handleAddToCart,
    handleToggleWishlist,
  } = state;

  const handleNavigateToCart = () => {
    if (!onNavigateToCart) return;
    onNavigateToCart();
    if (layout === 'modal' && onClose) {
      onClose();
    }
  };

  const structuredData = product
    ? {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.name,
        description: buildSeoDescription(product.description),
        image: product.images?.length ? product.images : [product.image],
        sku: `EL-${product.id.toString().padStart(4, '0')}`,
        brand: {
          '@type': 'Brand',
          name: DEFAULT_METADATA.siteName,
        },
        offers: {
          '@type': 'Offer',
          priceCurrency: 'PKR',
          price: product.price,
          availability: product.inStock
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
        },
        aggregateRating:
          product.rating && product.reviews
            ? {
                '@type': 'AggregateRating',
                ratingValue: product.rating,
                reviewCount: product.reviews,
              }
            : undefined,
      }
    : undefined;

  const cartShortcut = isInCart && onNavigateToCart && product ? (
    <div
      className={
        layout === 'modal'
          ? 'sticky bottom-0 left-0 right-0 flex justify-end p-4 -mb-4 -mx-4 sm:-mb-6 sm:-mx-6 mt-4'
          : 'flex justify-end mt-8'
      }
    >
      <Button
        className="bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 rounded-full shadow-2xl hover:shadow-pink-500/50 transition-all hover:scale-105 px-4 py-3 sm:px-6 sm:py-4"
        onClick={handleNavigateToCart}
      >
        <ShoppingBag className="h-4 w-4 sm:h-5 sm:w-5 mr-2" />
        <span className="text-sm sm:text-base">Go to Cart ({cartCount})</span>
      </Button>
    </div>
  ) : null;

  const detailContent = !product ? (
    <div className="flex-1 flex items-center justify-center py-12">
      <div className="text-center">
        <p className="text-lg text-gray-600 mb-4">Product not found</p>
        {onClose && (
          <Button
            onClick={onClose}
            className="bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 rounded-full"
          >
            Close
          </Button>
        )}
      </div>
    </div>
  ) : (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 sm:gap-6">
      <div className="relative lg:col-span-3 h-[300px] sm:h-[400px] lg:h-[500px]">
        <ImageWithFallback
          src={currentImage}
          alt={product.imageAlt || product.name}
          className="w-full h-full object-cover rounded-2xl sm:rounded-3xl"
        />
        <div className="absolute top-4 left-4 flex gap-2">
          {product.isNew && (
            <Badge className="bg-gradient-to-r from-green-400 to-emerald-500 border-0 rounded-full">✨ New</Badge>
          )}
          {product.isBestSeller && (
            <Badge className="bg-gradient-to-r from-pink-400 to-rose-500 border-0 rounded-full">⭐ Best Seller</Badge>
          )}
        </div>
      </div>

      <div className="lg:col-span-2 flex flex-col gap-3 sm:gap-4">
        <div className="space-y-3">
          <p className="text-sm text-gray-600 uppercase tracking-wide capitalize">
            {product.category} • {product.subCategory}
          </p>
          <h1 className="text-2xl text-transparent bg-clip-text bg-gradient-to-r from-pink-600 to-purple-600">
            {product.name}
          </h1>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="flex items-center">
                <Star className="h-4 w-4 fill-pink-400 text-pink-400" />
                <span className="ml-1 text-sm">{product.rating}</span>
              </div>
              <span className="text-gray-500 text-sm">({product.reviews} reviews)</span>
            </div>

            {product.inStock ? (
              <div className="flex items-center gap-1 text-green-600">
                <Check className="h-4 w-4" />
                <span className="text-sm">In Stock</span>
              </div>
            ) : (
              <span className="text-red-600 text-sm">Out of Stock</span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <span className="text-2xl bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
              Rs {product.price.toLocaleString()}
            </span>
            {product.originalPrice && (
              <span className="text-lg text-gray-400 line-through">
                Rs {product.originalPrice.toLocaleString()}
              </span>
            )}
          </div>
        </div>

        <div>
          <h3 className="text-pink-700 mb-2">Description</h3>
          {sanitizedDescription ? (
            <div
              className="prose prose-sm max-w-none text-gray-600 [&_*]:text-inherit [&_strong]:font-semibold"
              dangerouslySetInnerHTML={{ __html: sanitizedDescription }}
            />
          ) : (
            <p className="text-gray-400 text-sm">No description provided yet.</p>
          )}
        </div>

        {product.colorVariants && product.colorVariants.length > 0 ? (
          <div>
            <label className="block text-sm text-pink-700 mb-2">
              Color: <span className="text-gray-600">{product.colorVariants[selectedColorIndex]?.name}</span>
            </label>
            <div className="flex items-center gap-2 flex-wrap">
              {product.colorVariants.map((variant, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedColorIndex(index)}
                  className={`relative w-10 h-10 rounded-full border-2 transition-all duration-200 hover:scale-110 ${
                    selectedColorIndex === index
                      ? 'border-pink-500 shadow-lg shadow-pink-300'
                      : 'border-gray-300 hover:border-pink-300'
                  }`}
                  title={variant.name}
                  style={{ backgroundColor: variant.hexCode || '#f5f5f5' }}
                >
                  {selectedColorIndex === index && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-3 h-3 bg-white rounded-full shadow-md"></div>
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div>
            <label className="block text-sm text-gray-500 mb-2">
              Color: <span className="text-gray-400">No color options available</span>
            </label>
          </div>
        )}

        <div className="space-y-3">
          <div>
            <label className="block text-sm text-pink-700 mb-2">Quantity</label>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                className="border-2 border-pink-300 hover:bg-pink-50 rounded-full"
                onClick={() => setQuantity(prev => Math.max(1, prev - 1))}
              >
                -
              </Button>
              <span className="w-8 text-center text-sm">{quantity}</span>
              <Button
                variant="outline"
                size="sm"
                className="border-2 border-pink-300 hover:bg-pink-50 rounded-full"
                onClick={() => setQuantity(prev => prev + 1)}
              >
                +
              </Button>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex gap-3">
              <Button
                className="flex-1 bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 rounded-full shadow-md hover:shadow-lg transition-all"
                onClick={handleAddToCart}
                disabled={!product.inStock}
              >
                <ShoppingBag className="h-4 w-4 mr-2" />
                {isInCart ? 'Add More' : 'Add to Cart'}
              </Button>

              <Button
                variant="outline"
                size="icon"
                onClick={handleToggleWishlist}
                className={
                  isInWishlist
                    ? 'text-pink-500 border-pink-500 rounded-full border-2'
                    : 'rounded-full border-2 border-pink-300 hover:bg-pink-50'
                }
              >
                <Heart className={`h-4 w-4 ${isInWishlist ? 'fill-current' : ''}`} />
              </Button>
            </div>

            {isInCart && onNavigateToCart && (
              <Button
                variant="outline"
                className="w-full border-2 border-pink-300 hover:bg-pink-50 rounded-full"
                onClick={handleNavigateToCart}
              >
                🛒 View Cart ({cartCount})
              </Button>
            )}
          </div>
        </div>

        <div className="border-t border-pink-200 pt-3">
          <h3 className="text-pink-700 mb-2">Product Details</h3>
          <div className="space-y-1 text-sm text-gray-600">
            <div className="flex justify-between">
              <span>SKU:</span>
              <span>EL-{product.id.toString().padStart(4, '0')}</span>
            </div>
            <div className="flex justify-between">
              <span>Category:</span>
              <span className="capitalize">{product.category}</span>
            </div>
            <div className="flex justify-between">
              <span>Type:</span>
              <span className="capitalize">{product.subCategory}</span>
            </div>
            <div className="flex justify-between">
              <span>Availability:</span>
              <span className={product.inStock ? 'text-green-600' : 'text-red-600'}>
                {product.inStock ? 'In Stock' : 'Out of Stock'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {product && (
        <SEOHead
          title={product.seoTitle}
          description={buildSeoDescription(product.seoDescription || product.description, DEFAULT_METADATA.description)}
          keywords={product.seoKeywords}
          canonical={product.slug ? `/products/${product.slug}` : undefined}
          image={product.image}
          meta={
            product.seoTags && product.seoTags.length
              ? [
                  { name: 'product:tags', content: product.seoTags.join(', ') },
                  ...product.seoTags.map(tag => ({ property: 'product:tag', content: tag })),
                ]
              : undefined
          }
          structuredData={structuredData}
        />
      )}
      {layout === 'page' && onClose && (
        <div className="mb-6">
          <Button
            variant="outline"
            className="rounded-full gap-2"
            onClick={onClose}
          >
            <ArrowLeft className="h-4 w-4" />
            Back to shopping
          </Button>
        </div>
      )}
      {layout === 'modal' && cartShortcut}
      {detailContent}
      {layout === 'page' && cartShortcut}
    </>
  );
}

export function ProductDetail({ productSlug, isOpen, onClose, onNavigateToCart }: ProductDetailProps) {
  const state = useProductDetailState(productSlug, isOpen);

  return (
    <Dialog open={isOpen} onOpenChange={onClose} modal>
      <DialogContent className="max-w-[calc(100vw-2rem)] w-[95vw] max-h-[90vh] overflow-y-auto p-4 sm:p-6 bg-gradient-to-br from-pink-50 to-purple-50 border-2 border-pink-200 sm:max-w-[90vw]">
        <DialogHeader className="pb-2">
          <DialogTitle className="sr-only">Product Details</DialogTitle>
          <DialogDescription className="sr-only">
            {state.product
              ? `View detailed information about ${state.product.name} including price, description, and specifications.`
              : 'Product details'}
          </DialogDescription>
        </DialogHeader>
        <ProductDetailBody
          layout="modal"
          onClose={onClose}
          onNavigateToCart={onNavigateToCart}
          state={state}
        />
      </DialogContent>
    </Dialog>
  );
}

interface ProductDetailPageProps {
  productSlug: string;
  onClose?: () => void;
  onNavigateToCart?: () => void;
}

export function ProductDetailPage({ productSlug, onClose, onNavigateToCart }: ProductDetailPageProps) {
  const state = useProductDetailState(productSlug, true);

  return (
    <section className="bg-gradient-to-br from-pink-50 via-rose-50 to-purple-50 py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-white/80 backdrop-blur-sm border border-pink-100 p-4 sm:p-8 shadow-xl">
          <ProductDetailBody
            layout="page"
            onClose={onClose}
            onNavigateToCart={onNavigateToCart}
            state={state}
          />
        </div>
      </div>
    </section>
  );
}

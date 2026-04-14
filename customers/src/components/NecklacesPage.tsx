import { useEffect, useMemo, useState } from 'react';
import { Button } from './ui/button';
import { ProductCard } from './ProductCard';
import { useAppContext } from '../contexts/AppContext';
import { getProductsBySubCategory } from '../data/products';
import { toast } from 'sonner';
import { motion } from 'motion/react';

interface NecklacesPageProps {
  onViewProduct: (productId: number) => void;
  selectedSubCategory: string;
  onSubCategoryChange: (subCategory: string) => void;
}

const PAGE_SIZE = 9;

export function NecklacesPage({ onViewProduct, selectedSubCategory, onSubCategoryChange }: NecklacesPageProps) {
  const { state, dispatch, products, isLoadingProducts, productsError } = useAppContext();
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const categories = useMemo(
    () => [
      { id: 'all', label: 'All Necklaces' },
      { id: 'diamond', label: 'Diamond Necklaces' },
      { id: 'pearl', label: 'Pearl Necklaces' },
      { id: 'chains', label: 'Gold Chains' },
      { id: 'pendant', label: 'Pendant Necklaces' },
      { id: 'statement', label: 'Statement Pieces' },
    ],
    []
  );

  const activeSubCategory = useMemo(
    () => (categories.some(category => category.id === selectedSubCategory) ? selectedSubCategory : 'all'),
    [categories, selectedSubCategory]
  );
  
  const necklaces = useMemo(
    () => getProductsBySubCategory('necklaces', activeSubCategory, products),
    [products, activeSubCategory]
  );

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [activeSubCategory]);

  const visibleNecklaces = useMemo(
    () => necklaces.slice(0, Math.min(visibleCount, necklaces.length)),
    [necklaces, visibleCount]
  );

  const handleAddToCart = (product: any) => {
    dispatch({ type: 'ADD_TO_CART', payload: product });
    toast.success('Added to cart!');
  };

  const handleToggleWishlist = (product: any) => {
    const isInWishlist = state.wishlist.some(item => item.id === product.id);
    if (isInWishlist) {
      dispatch({ type: 'REMOVE_FROM_WISHLIST', payload: product.id });
      toast.success('Removed from wishlist');
    } else {
      dispatch({ type: 'ADD_TO_WISHLIST', payload: product });
      toast.success('Added to wishlist!');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 to-purple-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-pink-100 via-purple-100 to-rose-100 py-16 relative overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-10 right-10 w-32 h-32 bg-pink-300 rounded-full blur-3xl"></div>
          <div className="absolute bottom-10 left-10 w-40 h-40 bg-purple-300 rounded-full blur-3xl"></div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-block mb-4"
          >
            <span className="px-4 py-2 rounded-full bg-gradient-to-r from-pink-200 to-purple-200 text-purple-800 backdrop-blur-sm">
              📿 Necklace Collection
            </span>
          </motion.div>
          <motion.h1 
            className="text-4xl lg:text-5xl text-transparent bg-clip-text bg-gradient-to-r from-pink-600 via-purple-500 to-pink-600 mb-4"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.6 }}
          >
            Elegant Necklaces
          </motion.h1>
          <motion.p 
            className="text-lg text-gray-700 max-w-2xl mx-auto"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
          >
            Adorn yourself with our stunning collection of necklaces, from delicate chains to bold statement pieces.
          </motion.p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Filter Categories */}
        <div className="flex flex-wrap justify-center gap-4 mb-12">
          {categories.map((category) => (
            <Button
              key={category.id}
              variant={category.id === activeSubCategory ? "default" : "outline"}
              className={category.id === activeSubCategory 
                ? "bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 rounded-full" 
                : "border-2 border-pink-300 hover:bg-pink-50 rounded-full"}
              onClick={() => onSubCategoryChange(category.id)}
            >
              {category.label}
            </Button>
          ))}
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {visibleNecklaces.map((necklace, index) => (
            <ProductCard
              key={necklace.id}
              product={necklace}
              index={index}
              isInWishlist={state.wishlist.some(item => item.id === necklace.id)}
              onViewProduct={onViewProduct}
              onToggleWishlist={handleToggleWishlist}
              onAddToCart={handleAddToCart}
            />
          ))}
        </div>

        {necklaces.length === 0 && (
          <div className="mt-10 text-center text-gray-500">
            {isLoadingProducts ? 'Loading necklaces...' : 'No necklaces available in this selection yet.'}
          </div>
        )}

        {productsError && (
          <div className="mt-4 text-center text-sm text-gray-500">
            {productsError}
          </div>
        )}

        {visibleNecklaces.length < necklaces.length && (
          <motion.div 
            className="text-center mt-12"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
          >
            <Button 
              variant="outline" 
              size="lg" 
              onClick={() => setVisibleCount((prev) => Math.min(prev + PAGE_SIZE, necklaces.length))}
              className="px-8 border-2 border-pink-300 hover:bg-gradient-to-r hover:from-pink-500 hover:to-rose-500 hover:text-white hover:border-transparent rounded-full transition-all duration-300"
            >
              Load More Necklaces
            </Button>
          </motion.div>
        )}
      </div>
    </div>
  );
}

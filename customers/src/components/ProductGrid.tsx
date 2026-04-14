import { useMemo, useState } from 'react';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { Heart, Sparkles } from 'lucide-react';
import { Button } from './ui/button';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { useAppContext } from '../contexts/AppContext';
import { toast } from 'sonner';
import { motion } from 'motion/react';

interface ProductGridProps {
  onViewProduct: (productId: number) => void;
}

export function ProductGrid({ onViewProduct }: ProductGridProps) {
  const { state, dispatch, products } = useAppContext();
  const [showAllBestSellers, setShowAllBestSellers] = useState(false);

  const { bestSellers, fallbackProducts } = useMemo(() => {
    const bestSellerList = products.filter(product => product.isBestSeller);
    return {
      bestSellers: bestSellerList,
      fallbackProducts: products,
    };
  }, [products]);

  const sourceProducts = bestSellers.length > 0 ? bestSellers : fallbackProducts;
  const displayLimit = 6;
  const visibleProducts = showAllBestSellers ? sourceProducts : sourceProducts.slice(0, displayLimit);
  const canShowLoadMore = !showAllBestSellers && sourceProducts.length > displayLimit;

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
    <section className="py-20 bg-gradient-to-b from-pink-50 to-purple-50 relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-20 right-10 w-40 h-40 bg-rose-300 rounded-full blur-3xl"></div>
        <div className="absolute bottom-10 left-10 w-32 h-32 bg-purple-300 rounded-full blur-3xl"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.div 
          className="text-center mb-16"
          initial={{ opacity: 0, y: -20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-block mb-4">
            <span className="px-4 py-2 rounded-full bg-gradient-to-r from-pink-200 to-purple-200 text-purple-800 backdrop-blur-sm flex items-center gap-2 mx-auto w-fit">
              <Sparkles className="w-4 h-4" />
              Bestsellers
              <Sparkles className="w-4 h-4" />
            </span>
          </div>
          <h2 className="text-5xl text-transparent bg-clip-text bg-gradient-to-r from-pink-600 via-purple-500 to-pink-600 mb-4">
            Our Best Sellers
          </h2>
          <p className="text-lg text-gray-600">Discover the pieces our customers love most</p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {visibleProducts.map((product, index) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
            >
              <Card className="group cursor-pointer border-2 border-pink-100 hover:border-pink-300 hover:shadow-2xl transition-all duration-300 rounded-3xl overflow-hidden bg-white/80 backdrop-blur-sm">
                <CardContent className="p-0">
                  <div className="relative overflow-hidden">
                    <ImageWithFallback
                      src={product.image}
                      alt={product.name}
                      className="w-full h-64 object-cover group-hover:scale-110 transition-transform duration-500"
                      onClick={() => onViewProduct(product.id)}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-pink-900/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    
                    <div className="absolute top-4 left-4 flex flex-col gap-2">
                      {product.isNew && (
                        <Badge className="bg-gradient-to-r from-green-400 to-emerald-500 border-0 rounded-full shadow-lg">
                          ✨ New
                        </Badge>
                      )}
                      {product.originalPrice && (
                        <Badge className="bg-gradient-to-r from-red-400 to-pink-500 border-0 rounded-full shadow-lg">
                          💝 Sale
                        </Badge>
                      )}
                    </div>
                    
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                      className={`absolute top-4 right-4 p-2 rounded-full backdrop-blur-md transition-all duration-300 shadow-lg ${
                        state.wishlist.some(item => item.id === product.id) 
                          ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white' 
                          : 'bg-white/90 hover:bg-white text-gray-600'
                      }`}
                      onClick={() => handleToggleWishlist(product)}
                    >
                      <Heart className={`h-5 w-5 ${
                        state.wishlist.some(item => item.id === product.id) ? 'fill-current' : ''
                      }`} />
                    </motion.button>

                    {/* Sparkle effect on hover */}
                    <motion.div 
                      className="absolute bottom-4 left-4 text-white opacity-0 group-hover:opacity-100"
                      animate={{ 
                        rotate: [0, 360],
                        scale: [1, 1.2, 1]
                      }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      <Sparkles className="w-6 h-6" />
                    </motion.div>
                  </div>
                  <div className="p-6" onClick={() => onViewProduct(product.id)}>
                    <h3 className="text-lg text-gray-900 mb-2 group-hover:text-pink-600 transition-colors">{product.name}</h3>
                    <div className="flex items-center gap-2">
                      <span className="text-xl bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
                        Rs {product.price.toLocaleString()}
                      </span>
                      {product.originalPrice && (
                        <span className="text-sm text-gray-400 line-through">Rs {product.originalPrice.toLocaleString()}</span>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
          {visibleProducts.length === 0 && (
            <div className="col-span-full py-12 text-center text-sm text-gray-500">
              No products available yet. Please check back soon.
            </div>
          )}
        </div>

        {canShowLoadMore && (
          <div className="mt-10 text-center">
            <Button
              size="lg"
              className="rounded-full bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600"
              onClick={() => setShowAllBestSellers(true)}
            >
              Load More Best Sellers
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}

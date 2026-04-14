import { Button } from './ui/button';
import { Card, CardContent, CardFooter } from './ui/card';
import { Badge } from './ui/badge';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { useAppContext } from '../contexts/AppContext';
import { Heart, Star, ShoppingBag, X } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { motion } from 'motion/react';

interface WishlistPageProps {
  onViewProduct: (productId: number) => void;
}

export function WishlistPage({ onViewProduct }: WishlistPageProps) {
  const { state, dispatch } = useAppContext();

  const handleRemoveFromWishlist = (id: number) => {
    dispatch({ type: 'REMOVE_FROM_WISHLIST', payload: id });
    toast.success('Removed from wishlist');
  };

  const handleAddToCart = (product: any) => {
    dispatch({ type: 'ADD_TO_CART', payload: product });
    toast.success('Added to cart!');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 to-purple-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-pink-100 via-purple-100 to-rose-100 py-16 relative overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-10 left-10 w-32 h-32 bg-pink-300 rounded-full blur-3xl"></div>
          <div className="absolute bottom-10 right-10 w-40 h-40 bg-purple-300 rounded-full blur-3xl"></div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <motion.h1 
            className="text-4xl lg:text-5xl text-transparent bg-clip-text bg-gradient-to-r from-pink-600 via-purple-500 to-pink-600 mb-4"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            Your Wishlist 💖
          </motion.h1>
          <motion.p 
            className="text-lg text-gray-700 max-w-2xl mx-auto"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.6 }}
          >
            Keep track of your favorite pieces and never lose sight of the jewelry that speaks to your heart.
          </motion.p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {state.wishlist.length === 0 ? (
          <div className="text-center py-16">
            <Heart className="h-16 w-16 mx-auto mb-6 text-pink-300" />
            <h2 className="text-2xl text-gray-900 mb-4">Your wishlist is empty</h2>
            <p className="text-gray-600 mb-8 max-w-md mx-auto">
              Start building your collection by adding beautiful pieces that catch your eye.
            </p>
            <Button className="bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 rounded-full px-8">
              Browse Collection
            </Button>
          </div>
        ) : (
          <>
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl text-transparent bg-clip-text bg-gradient-to-r from-pink-600 to-purple-600">
                {state.wishlist.length} {state.wishlist.length === 1 ? 'Item' : 'Items'} in Your Wishlist
              </h2>
              <p className="text-gray-700">
                Total Value: Rs {state.wishlist.reduce((sum, item) => sum + item.price, 0).toLocaleString()}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {state.wishlist.map((product, index) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1, duration: 0.5 }}
                >
                <Card className="group border-2 border-pink-100 hover:border-pink-300 hover:shadow-2xl transition-all duration-300 overflow-hidden rounded-3xl bg-white/80 backdrop-blur-sm">
                  <div className="relative">
                    <ImageWithFallback
                      src={product.image}
                      alt={product.name}
                      className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300 cursor-pointer"
                      onClick={() => onViewProduct(product.id)}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-pink-900/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    <div className="absolute top-4 left-4 flex gap-2">
                      {product.isNew && (
                        <Badge className="bg-gradient-to-r from-green-400 to-emerald-500 border-0 rounded-full">✨ New</Badge>
                      )}
                      {product.isBestSeller && (
                        <Badge className="bg-gradient-to-r from-pink-400 to-rose-500 border-0 rounded-full">⭐ Best Seller</Badge>
                      )}
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                      className="absolute top-4 right-4 p-2 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-lg"
                      onClick={() => handleRemoveFromWishlist(product.id)}
                    >
                      <X className="h-5 w-5" />
                    </motion.button>
                  </div>
                  
                  <CardContent className="p-6">
                    <h3 
                      className="text-lg mb-2 group-hover:text-pink-600 transition-colors cursor-pointer"
                      onClick={() => onViewProduct(product.id)}
                    >
                      {product.name}
                    </h3>
                    
                    <div className="flex items-center gap-2 mb-3">
                      <div className="flex items-center">
                        <Star className="h-4 w-4 fill-pink-400 text-pink-400" />
                        <span className="text-sm text-gray-600 ml-1">{product.rating}</span>
                      </div>
                      <span className="text-sm text-gray-500">({product.reviews} reviews)</span>
                    </div>
                    
                    <div className="flex items-center gap-2 mb-4">
                      <span className="text-2xl bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
                        Rs {product.price.toLocaleString()}
                      </span>
                      {product.originalPrice && (
                        <span className="text-lg text-gray-400 line-through">
                          Rs {product.originalPrice.toLocaleString()}
                        </span>
                      )}
                    </div>

                    <p className="text-sm text-gray-500 capitalize mb-4">
                      {product.category} • {product.subCategory}
                    </p>
                  </CardContent>
                  
                  <CardFooter className="p-6 pt-0 space-y-2">
                    <Button 
                      className="w-full bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 rounded-full"
                      onClick={() => handleAddToCart(product)}
                    >
                      <ShoppingBag className="h-4 w-4 mr-2" />
                      Add to Cart
                    </Button>
                    <Button 
                      variant="outline" 
                      className="w-full border-2 border-pink-300 hover:bg-pink-50 rounded-full"
                      onClick={() => onViewProduct(product.id)}
                    >
                      View Details
                    </Button>
                  </CardFooter>
                </Card>
                </motion.div>
              ))}
            </div>

            {/* Add All to Cart */}
            {state.wishlist.length > 1 && (
              <div className="text-center mt-12">
                <Button 
                  size="lg" 
                  className="bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 px-8 rounded-full shadow-lg hover:shadow-xl transition-all"
                  onClick={() => {
                    state.wishlist.forEach(product => {
                      dispatch({ type: 'ADD_TO_CART', payload: product });
                    });
                    toast.success('Added all items to cart!');
                  }}
                >
                  <ShoppingBag className="h-5 w-5 mr-2" />
                  Add All to Cart
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
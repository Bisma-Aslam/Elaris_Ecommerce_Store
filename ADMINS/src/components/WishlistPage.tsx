import { Button } from './ui/button';
import { Card, CardContent, CardFooter } from './ui/card';
import { Badge } from './ui/badge';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { useAppContext } from '../contexts/AppContext';
import { Heart, Star, ShoppingBag, X } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { formatCurrency } from '../utils/currency';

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
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-amber-50 to-orange-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl lg:text-5xl font-serif text-gray-900 mb-4">
            Your <span className="text-amber-800">Wishlist</span>
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Keep track of your favorite pieces and never lose sight of the jewelry that speaks to your heart.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {state.wishlist.length === 0 ? (
          <div className="text-center py-16">
            <Heart className="h-16 w-16 mx-auto mb-6 text-gray-300" />
            <h2 className="text-2xl font-serif text-gray-900 mb-4">Your wishlist is empty</h2>
            <p className="text-gray-600 mb-8 max-w-md mx-auto">
              Start building your collection by adding beautiful pieces that catch your eye.
            </p>
            <Button className="bg-amber-800 hover:bg-amber-900">
              Browse Collection
            </Button>
          </div>
        ) : (
          <>
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-serif text-gray-900">
                {state.wishlist.length} {state.wishlist.length === 1 ? 'Item' : 'Items'} in Your Wishlist
              </h2>
              <p className="text-gray-600">
                Total Value: {formatCurrency(state.wishlist.reduce((sum, item) => sum + item.price, 0))}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {state.wishlist.map((product) => (
                <Card key={product.id} className="group hover:shadow-lg transition-shadow overflow-hidden">
                  <div className="relative">
                    <ImageWithFallback
                      src={product.image}
                      alt={product.name}
                      className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300 cursor-pointer"
                      onClick={() => onViewProduct(product.id)}
                    />
                    <div className="absolute top-4 left-4 flex gap-2">
                      {product.isNew && (
                        <Badge className="bg-green-500 hover:bg-green-600">New</Badge>
                      )}
                      {product.isBestSeller && (
                        <Badge className="bg-amber-600 hover:bg-amber-700">Best Seller</Badge>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute top-4 right-4 bg-white/80 hover:bg-white text-red-500"
                      onClick={() => handleRemoveFromWishlist(product.id)}
                    >
                      <X className="h-5 w-5" />
                    </Button>
                  </div>
                  
                  <CardContent className="p-6">
                    <h3 
                      className="font-semibold text-lg mb-2 group-hover:text-amber-800 transition-colors cursor-pointer"
                      onClick={() => onViewProduct(product.id)}
                    >
                      {product.name}
                    </h3>
                    
                    <div className="flex items-center gap-2 mb-3">
                      <div className="flex items-center">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <span className="text-sm text-gray-600 ml-1">{product.rating}</span>
                      </div>
                      <span className="text-sm text-gray-500">({product.reviews} reviews)</span>
                    </div>
                    
                    <div className="flex items-center gap-2 mb-4">
                      <span className="text-2xl font-semibold text-amber-800">
                        {formatCurrency(product.price)}
                      </span>
                      {product.originalPrice && (
                        <span className="text-lg text-gray-500 line-through">
                          {formatCurrency(product.originalPrice)}
                        </span>
                      )}
                    </div>

                    <p className="text-sm text-gray-500 capitalize mb-4">
                      {product.category} • {product.subCategory}
                    </p>
                  </CardContent>
                  
                  <CardFooter className="p-6 pt-0 space-y-2">
                    <Button 
                      className="w-full bg-amber-800 hover:bg-amber-900"
                      onClick={() => handleAddToCart(product)}
                    >
                      <ShoppingBag className="h-4 w-4 mr-2" />
                      Add to Cart
                    </Button>
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => onViewProduct(product.id)}
                    >
                      View Details
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>

            {/* Add All to Cart */}
            {state.wishlist.length > 1 && (
              <div className="text-center mt-12">
                <Button 
                  size="lg" 
                  className="bg-amber-800 hover:bg-amber-900 px-8"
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
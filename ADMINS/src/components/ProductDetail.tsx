import { useState } from 'react';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Badge } from './ui/badge';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { useAppContext } from '../contexts/AppContext';
import { getProductById } from '../data/products';
import { Heart, Star, ShoppingBag, Check } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { formatCurrency } from '../utils/currency';

interface ProductDetailProps {
  productId: number | null;
  isOpen: boolean;
  onClose: () => void;
}

export function ProductDetail({ productId, isOpen, onClose }: ProductDetailProps) {
  const { state, dispatch } = useAppContext();
  const [quantity, setQuantity] = useState(1);
  
  const product = productId ? getProductById(productId) : null;
  
  if (!product) return null;

  const isInWishlist = state.wishlist.some(item => item.id === product.id);
  const isInCart = state.cart.some(item => item.id === product.id);

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      dispatch({ type: 'ADD_TO_CART', payload: product });
    }
    toast.success(`Added ${product.name} to cart!`);
  };

  const handleToggleWishlist = () => {
    if (isInWishlist) {
      dispatch({ type: 'REMOVE_FROM_WISHLIST', payload: product.id });
      toast.success('Removed from wishlist');
    } else {
      dispatch({ type: 'ADD_TO_WISHLIST', payload: product });
      toast.success('Added to wishlist!');
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="!max-w-[98vw] !w-[98vw] !h-[95vh] overflow-hidden p-6 sm:!max-w-[98vw] flex flex-col">
        <DialogHeader className="pb-2">
          <DialogTitle className="sr-only">Product Details</DialogTitle>
          <DialogDescription className="sr-only">
            View detailed information about {product.name} including price, description, and specifications.
          </DialogDescription>
        </DialogHeader>
        
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-5 gap-6 min-h-0">
          {/* Product Image */}
          <div className="relative lg:col-span-3 min-h-0">
            <ImageWithFallback
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover rounded-lg"
            />
            <div className="absolute top-4 left-4 flex gap-2">
              {product.isNew && (
                <Badge className="bg-green-500 hover:bg-green-600">New</Badge>
              )}
              {product.isBestSeller && (
                <Badge className="bg-amber-600 hover:bg-amber-700">Best Seller</Badge>
              )}
            </div>
          </div>

          {/* Product Info */}
          <div className="lg:col-span-2 flex flex-col gap-4 min-h-0 overflow-y-auto">
            <div className="space-y-3">
              <p className="text-sm text-gray-500 uppercase tracking-wide capitalize">
                {product.category} • {product.subCategory}
              </p>
              <h1 className="text-2xl font-serif text-gray-900">
                {product.name}
              </h1>
              
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <div className="flex items-center">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span className="ml-1 font-semibold text-sm">{product.rating}</span>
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
                <span className="text-2xl font-semibold text-amber-800">
                  {formatCurrency(product.price)}
                </span>
                {product.originalPrice && (
                  <span className="text-lg text-gray-500 line-through">
                    {formatCurrency(product.originalPrice)}
                  </span>
                )}
              </div>
            </div>

            <div>
              <h3 className="font-semibold mb-2">Description</h3>
              <p className="text-gray-600 text-sm leading-relaxed">{product.description}</p>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium mb-2">Quantity</label>
                <div className="flex items-center gap-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  >
                    -
                  </Button>
                  <span className="w-8 text-center font-semibold text-sm">{quantity}</span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setQuantity(quantity + 1)}
                  >
                    +
                  </Button>
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  className="flex-1 bg-amber-800 hover:bg-amber-900"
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
                  className={isInWishlist ? 'text-red-500 border-red-500' : ''}
                >
                  <Heart className={`h-4 w-4 ${isInWishlist ? 'fill-current' : ''}`} />
                </Button>
              </div>
            </div>

            <div className="border-t border-gray-200 pt-3">
              <h3 className="font-semibold mb-2">Product Details</h3>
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
      </DialogContent>
    </Dialog>
  );
}
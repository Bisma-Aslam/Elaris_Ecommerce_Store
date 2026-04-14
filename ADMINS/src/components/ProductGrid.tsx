import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { Heart } from 'lucide-react';
import { Button } from './ui/button';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { useAppContext } from '../contexts/AppContext';
import { allProducts } from '../data/products';
import { toast } from 'sonner@2.0.3';
import { formatCurrency } from '../utils/currency';

interface ProductGridProps {
  onViewProduct: (productId: number) => void;
}

export function ProductGrid({ onViewProduct }: ProductGridProps) {
  const { state, dispatch } = useAppContext();
  
  // Get a mix of products for the grid
  const products = allProducts.slice(0, 6);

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
    <section className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-serif text-gray-900 mb-4">Our Best Sellers</h2>
          <p className="text-lg text-gray-600">Discover the pieces our customers love most</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {products.map((product) => (
            <Card key={product.id} className="group cursor-pointer hover:shadow-lg transition-shadow duration-300">
              <CardContent className="p-0">
                <div className="relative overflow-hidden rounded-t-lg">
                  <ImageWithFallback
                    src={product.image}
                    alt={product.name}
                    className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
                    onClick={() => onViewProduct(product.id)}
                  />
                  <div className="absolute top-4 left-4 flex flex-col gap-2">
                    {product.isNew && <Badge className="bg-green-600">New</Badge>}
                    {product.originalPrice && <Badge className="bg-red-600">Sale</Badge>}
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className={`absolute top-4 right-4 bg-white/80 hover:bg-white ${
                      state.wishlist.some(item => item.id === product.id) ? 'text-red-500' : ''
                    }`}
                    onClick={() => handleToggleWishlist(product)}
                  >
                    <Heart className={`h-4 w-4 ${
                      state.wishlist.some(item => item.id === product.id) ? 'fill-current' : ''
                    }`} />
                  </Button>
                </div>
                <div className="p-6" onClick={() => onViewProduct(product.id)}>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{product.name}</h3>
                  <div className="flex items-center gap-2">
                    <span className="text-xl font-semibold text-amber-800">{formatCurrency(product.price)}</span>
                    {product.originalPrice && (
                      <span className="text-sm text-gray-500 line-through">{formatCurrency(product.originalPrice)}</span>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="text-center mt-12">
          <Button size="lg" variant="outline">
            View All Products
          </Button>
        </div>
      </div>
    </section>
  );
}
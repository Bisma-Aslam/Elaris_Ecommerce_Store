import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { allProducts } from '../data/products';
import { formatCurrency } from '../utils/currency';

interface FeaturedProductsProps {
  onViewProduct: (productId: number) => void;
}

export function FeaturedProducts({ onViewProduct }: FeaturedProductsProps) {
  // Get featured products (best sellers)
  const featuredProducts = allProducts.filter(product => product.isBestSeller).slice(0, 3);
  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-serif text-gray-900 mb-4">Featured Collections</h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Handpicked selections from our master craftsmen, each piece tells a unique story of elegance and sophistication.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {featuredProducts.map((product) => (
            <Card key={product.id} className="group cursor-pointer hover:shadow-xl transition-shadow duration-300">
              <CardContent className="p-0">
                <div className="relative overflow-hidden rounded-t-lg">
                  <ImageWithFallback
                    src={product.image}
                    alt={product.name}
                    className="w-full h-80 object-cover group-hover:scale-105 transition-transform duration-300"
                    onClick={() => onViewProduct(product.id)}
                  />
                  <div className="absolute inset-0 bg-black opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
                </div>
                <div className="p-6">
                  <div className="text-sm text-amber-800 mb-2 capitalize">{product.category}</div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">{product.name}</h3>
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-semibold text-amber-800">{formatCurrency(product.price)}</span>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => onViewProduct(product.id)}
                    >
                      View Details
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
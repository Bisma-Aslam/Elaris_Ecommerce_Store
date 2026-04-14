import { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardFooter } from './ui/card';
import { Badge } from './ui/badge';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { getProductsByCategory, getProductsBySubCategory } from '../data/products';
import { Heart, Star, ShoppingBag } from 'lucide-react';
import { toast } from 'sonner';
import { formatCurrency } from '../utils/currency';

interface RingsPageProps {
  onViewProduct: (productId: number) => void;
}

export function RingsPage({ onViewProduct }: RingsPageProps) {
  const [selectedSubCategory, setSelectedSubCategory] = useState('all');
  
  const rings = getProductsBySubCategory('rings', selectedSubCategory);

  const handleAddToCart = (_product: unknown) => {
    toast.info('Preview-only: cart is not available in Admin.');
  };

  const handleToggleWishlist = (_product: unknown) => {
    toast.info('Preview-only: wishlist is not available in Admin.');
  };

  const categories = [
    { id: 'all', label: 'All Rings' },
    { id: 'engagement', label: 'Engagement Rings' },
    { id: 'wedding', label: 'Wedding Bands' },
    { id: 'promise', label: 'Promise Rings' },
    { id: 'cocktail', label: 'Cocktail Rings' },
    { id: 'vintage', label: 'Vintage Rings' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-amber-50 to-orange-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl lg:text-5xl font-serif text-gray-900 mb-4">
            Exquisite <span className="text-amber-800">Rings</span>
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            From engagement rings to statement pieces, discover our carefully curated collection of handcrafted rings.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Filter Categories */}
        <div className="flex flex-wrap justify-center gap-4 mb-12">
          {categories.map((category) => (
            <Button
              key={category.id}
              variant={category.id === selectedSubCategory ? "default" : "outline"}
              className={category.id === selectedSubCategory ? "bg-amber-800 hover:bg-amber-900" : ""}
              onClick={() => setSelectedSubCategory(category.id)}
            >
              {category.label}
            </Button>
          ))}
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {rings.map((ring) => (
            <Card key={ring.id} className="group hover:shadow-lg transition-shadow overflow-hidden">
              <div className="relative">
                <ImageWithFallback
                  src={ring.image}
                  alt={ring.name}
                  className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300 cursor-pointer"
                  onClick={() => onViewProduct(ring.id)}
                />
                <div className="absolute top-4 left-4 flex gap-2">
                  {ring.isNew && (
                    <Badge className="bg-green-500 hover:bg-green-600">New</Badge>
                  )}
                  {ring.isBestSeller && (
                    <Badge className="bg-amber-600 hover:bg-amber-700">Best Seller</Badge>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute top-4 right-4 bg-white/80 hover:bg-white"
                  onClick={() => handleToggleWishlist(ring)}
                >
                  <Heart className="h-5 w-5" />
                </Button>
              </div>
              
              <CardContent className="p-6">
                <h3 
                  className="font-semibold text-lg mb-2 group-hover:text-amber-800 transition-colors cursor-pointer"
                  onClick={() => onViewProduct(ring.id)}
                >
                  {ring.name}
                </h3>
                
                <div className="flex items-center gap-2 mb-3">
                  <div className="flex items-center">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm text-gray-600 ml-1">{ring.rating}</span>
                  </div>
                  <span className="text-sm text-gray-500">({ring.reviews} reviews)</span>
                </div>
                
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-semibold text-amber-800">
                    {formatCurrency(ring.price)}
                  </span>
                  {ring.originalPrice && (
                    <span className="text-lg text-gray-500 line-through">
                      {formatCurrency(ring.originalPrice)}
                    </span>
                  )}
                </div>
              </CardContent>
              
              <CardFooter className="p-6 pt-0">
                <Button 
                  className="w-full bg-amber-800 hover:bg-amber-900"
                  onClick={() => handleAddToCart(ring)}
                >
                  <ShoppingBag className="h-4 w-4 mr-2" />
                  Add to Cart
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>

        {/* Load More Button */}
        <div className="text-center mt-12">
          <Button variant="outline" size="lg" className="px-8">
            Load More Rings
          </Button>
        </div>
      </div>
    </div>
  );
}
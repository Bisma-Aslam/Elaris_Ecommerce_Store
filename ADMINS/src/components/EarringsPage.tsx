import { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardFooter } from './ui/card';
import { Badge } from './ui/badge';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { getProductsBySubCategory } from '../data/products';
import { Heart, Star, ShoppingBag } from 'lucide-react';
import { toast } from 'sonner';
import { formatCurrency } from '../utils/currency';

interface EarringsPageProps {
  onViewProduct: (productId: number) => void;
}

export function EarringsPage({ onViewProduct }: EarringsPageProps) {
  const [selectedSubCategory, setSelectedSubCategory] = useState('all');
  
  const earrings = getProductsBySubCategory('earrings', selectedSubCategory);

  const handleAddToCart = (_product: unknown) => {
    toast.info('Preview-only: cart is not available in Admin.');
  };

  const handleToggleWishlist = (_product: unknown) => {
    toast.info('Preview-only: wishlist is not available in Admin.');
  };

  const categories = [
    { id: 'all', label: 'All Earrings' },
    { id: 'studs', label: 'Stud Earrings' },
    { id: 'drops', label: 'Drop Earrings' },
    { id: 'hoops', label: 'Hoop Earrings' },
    { id: 'chandelier', label: 'Chandelier Earrings' },
    { id: 'vintage', label: 'Vintage Earrings' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-amber-50 to-orange-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl lg:text-5xl font-serif text-gray-900 mb-4">
            Stunning <span className="text-amber-800">Earrings</span>
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            From classic studs to dramatic chandeliers, find the perfect earrings to complement your style.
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
          {earrings.map((earring) => (
            <Card key={earring.id} className="group hover:shadow-lg transition-shadow overflow-hidden">
              <div className="relative">
                <ImageWithFallback
                  src={earring.image}
                  alt={earring.name}
                  className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300 cursor-pointer"
                  onClick={() => onViewProduct(earring.id)}
                />
                <div className="absolute top-4 left-4 flex gap-2">
                  {earring.isNew && (
                    <Badge className="bg-green-500 hover:bg-green-600">New</Badge>
                  )}
                  {earring.isBestSeller && (
                    <Badge className="bg-amber-600 hover:bg-amber-700">Best Seller</Badge>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute top-4 right-4 bg-white/80 hover:bg-white"
                  onClick={() => handleToggleWishlist(earring)}
                >
                  <Heart className="h-5 w-5" />
                </Button>
              </div>
              
              <CardContent className="p-6">
                <h3 
                  className="font-semibold text-lg mb-2 group-hover:text-amber-800 transition-colors cursor-pointer"
                  onClick={() => onViewProduct(earring.id)}
                >
                  {earring.name}
                </h3>
                
                <div className="flex items-center gap-2 mb-3">
                  <div className="flex items-center">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm text-gray-600 ml-1">{earring.rating}</span>
                  </div>
                  <span className="text-sm text-gray-500">({earring.reviews} reviews)</span>
                </div>
                
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-semibold text-amber-800">
                    {formatCurrency(earring.price)}
                  </span>
                  {earring.originalPrice && (
                    <span className="text-lg text-gray-500 line-through">
                      {formatCurrency(earring.originalPrice)}
                    </span>
                  )}
                </div>
              </CardContent>
              
              <CardFooter className="p-6 pt-0">
                <Button 
                  className="w-full bg-amber-800 hover:bg-amber-900"
                  onClick={() => handleAddToCart(earring)}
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
            Load More Earrings
          </Button>
        </div>
      </div>
    </div>
  );
}
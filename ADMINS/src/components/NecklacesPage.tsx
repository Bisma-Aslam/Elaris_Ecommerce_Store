import { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { Heart, Star } from 'lucide-react';
import { getProductsBySubCategory } from '../data/products';
import { toast } from 'sonner';
import { formatCurrency } from '../utils/currency';

interface NecklacesPageProps {
  onViewProduct: (productId: number) => void;
}

export function NecklacesPage({ onViewProduct }: NecklacesPageProps) {
  const [selectedSubCategory, setSelectedSubCategory] = useState('all');
  
  const necklaces = getProductsBySubCategory('necklaces', selectedSubCategory);

  const handleToggleWishlist = (_product: unknown) => {
    toast.info('Preview-only: wishlist is not available in Admin.');
  };

  const categories = [
    { id: 'all', label: 'All Necklaces' },
    { id: 'diamond', label: 'Diamond Necklaces' },
    { id: 'pearl', label: 'Pearl Necklaces' },
    { id: 'chains', label: 'Gold Chains' },
    { id: 'pendant', label: 'Pendant Necklaces' },
    { id: 'statement', label: 'Statement Pieces' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-amber-50 to-orange-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl lg:text-5xl font-serif text-gray-900 mb-4">
            Elegant <span className="text-amber-800">Necklaces</span>
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Adorn yourself with our stunning collection of necklaces, from delicate chains to bold statement pieces.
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
          {necklaces.map((necklace) => (
            <Card key={necklace.id} className="group hover:shadow-lg transition-shadow overflow-hidden">
              <div className="relative">
                <ImageWithFallback
                  src={necklace.image}
                  alt={necklace.name}
                  className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300 cursor-pointer"
                  onClick={() => onViewProduct(necklace.id)}
                />
                <div className="absolute top-4 left-4 flex gap-2">
                  {necklace.isNew && (
                    <Badge className="bg-green-500 hover:bg-green-600">New</Badge>
                  )}
                  {necklace.isBestSeller && (
                    <Badge className="bg-amber-600 hover:bg-amber-700">Best Seller</Badge>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute top-4 right-4 bg-white/80 hover:bg-white"
                  onClick={() => handleToggleWishlist(necklace)}
                >
                  <Heart className="h-5 w-5" />
                </Button>
              </div>
              
              <CardContent className="p-6">
                <h3 
                  className="font-semibold text-lg mb-2 group-hover:text-amber-800 transition-colors cursor-pointer"
                  onClick={() => onViewProduct(necklace.id)}
                >
                  {necklace.name}
                </h3>
                
                <div className="flex items-center gap-2 mb-3">
                  <div className="flex items-center">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm text-gray-600 ml-1">{necklace.rating}</span>
                  </div>
                  <span className="text-sm text-gray-500">({necklace.reviews} reviews)</span>
                </div>
                
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-semibold text-amber-800">
                    {formatCurrency(necklace.price)}
                  </span>
                  {necklace.originalPrice && (
                    <span className="text-lg text-gray-500 line-through">
                      {formatCurrency(necklace.originalPrice)}
                    </span>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Load More Button */}
        <div className="text-center mt-12">
          <Button variant="outline" size="lg" className="px-8">
            Load More Necklaces
          </Button>
        </div>
      </div>
    </div>
  );
}
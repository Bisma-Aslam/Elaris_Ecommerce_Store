import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent } from './ui/card';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { useAppContext } from '../contexts/AppContext';
import { searchProducts } from '../data/products';
import { X, Search } from 'lucide-react';
import type { Product } from '../types';

interface SearchOverlayProps {
  onSelectProduct: (productId: number) => void;
  onNavigate: (page: string) => void;
}

export function SearchOverlay({ onSelectProduct, onNavigate }: SearchOverlayProps) {
  const { state, dispatch, products } = useAppContext();
  const [searchResults, setSearchResults] = useState<Product[]>(() => searchProducts('', products));
  const [localQuery, setLocalQuery] = useState('');
  const [isRedirecting, setIsRedirecting] = useState(false);

  useEffect(() => {
    const results = searchProducts(localQuery, products);
    setSearchResults(results);
    
    // Check if the query matches a category and redirect
    if (localQuery.trim()) {
      const query = localQuery.toLowerCase().trim();
      const categoryMap: { [key: string]: string } = {
        'ring': 'rings',
        'rings': 'rings',
        'necklace': 'necklaces',
        'necklaces': 'necklaces',
        'earring': 'earrings',
        'earrings': 'earrings',
        'bracelet': 'bracelets',
        'bracelets': 'bracelets',
        'collection': 'collections',
        'collections': 'collections'
      };
      
      if (categoryMap[query]) {
        setIsRedirecting(true);
        // Small delay to allow user to see they typed something before redirecting
        setTimeout(() => {
          onNavigate(categoryMap[query]);
          handleClose();
          setIsRedirecting(false);
        }, 800);
      } else {
        setIsRedirecting(false);
      }
    } else {
      setIsRedirecting(false);
    }
  }, [localQuery, onNavigate, products]);

  const handleClose = () => {
    dispatch({ type: 'TOGGLE_SEARCH' });
    setLocalQuery('');
    setIsRedirecting(false);
  };

  const handleProductClick = (productId: number) => {
    onSelectProduct(productId);
    handleClose();
  };

  if (!state.isSearchOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-start justify-center pt-20">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-4xl max-h-[80vh] overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-serif text-gray-900">Search Elaris</h2>
            <Button variant="ghost" size="icon" onClick={handleClose}>
              <X className="h-6 w-6" />
            </Button>
          </div>
          
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <Input
              type="text"
              placeholder="Search for rings, necklaces, earrings..."
              value={localQuery}
              onChange={(e) => setLocalQuery(e.target.value)}
              className="pl-10 text-lg h-12"
              autoFocus
            />
          </div>
        </div>

        <div className="p-6 overflow-y-auto max-h-96">
          {isRedirecting ? (
            <div className="text-center py-12 text-amber-800">
              <div className="animate-spin h-12 w-12 mx-auto mb-4 border-4 border-amber-800 border-t-transparent rounded-full"></div>
              <p className="font-semibold">Taking you to {localQuery.toLowerCase()}...</p>
            </div>
          ) : searchResults.length === 0 && localQuery.trim() !== '' ? (
            <div className="text-center py-12 text-gray-500">
              <Search className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No products found for "{localQuery}"</p>
              <p className="text-sm mt-2">Try searching for rings, necklaces, earrings, or bracelets</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {searchResults.slice(0, 12).map((product) => (
                <Card
                  key={product.id}
                  className="cursor-pointer hover:shadow-lg transition-shadow"
                  onClick={() => handleProductClick(product.id)}
                >
                  <CardContent className="p-4">
                    <ImageWithFallback
                      src={product.image}
                      alt={product.name}
                      className="w-full h-32 object-cover rounded-lg mb-3"
                    />
                    <h3 className="font-semibold text-sm mb-1 line-clamp-2">
                      {product.name}
                    </h3>
                    <p className="text-amber-800 font-semibold">
                      Rs{product.price.toLocaleString()}
                    </p>
                    <p className="text-xs text-gray-500 capitalize">
                      {product.category} • {product.subCategory}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
          
          {searchResults.length > 12 && (
            <div className="text-center mt-6">
              <p className="text-gray-500">
                Showing 12 of {searchResults.length} results
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
import { motion } from 'motion/react';
import { Card, CardContent, CardFooter } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { Heart, Star, ShoppingBag } from 'lucide-react';
import type { Product } from '../types';

interface ProductCardProps {
  product: Product;
  index: number;
  isInWishlist: boolean;
  onViewProduct: (id: number) => void;
  onToggleWishlist: (product: Product) => void;
  onAddToCart: (product: Product) => void;
}

export function ProductCard({ 
  product, 
  index, 
  isInWishlist, 
  onViewProduct, 
  onToggleWishlist, 
  onAddToCart 
}: ProductCardProps) {
  return (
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
            className="w-full h-64 object-cover group-hover:scale-110 transition-transform duration-500 cursor-pointer"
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
            className={`absolute top-4 right-4 p-2 rounded-full backdrop-blur-md transition-all duration-300 shadow-lg ${
              isInWishlist 
                ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white' 
                : 'bg-white/90 hover:bg-white text-gray-600'
            }`}
            onClick={() => onToggleWishlist(product)}
          >
            <Heart className={`h-5 w-5 ${
              isInWishlist ? 'fill-current' : ''
            }`} />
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
          
          <div className="flex items-center gap-2 mb-3">
            <span className="text-2xl bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
              Rs{product.price.toLocaleString()}
            </span>
            {product.originalPrice && (
              <span className="text-lg text-gray-400 line-through">
                Rs{product.originalPrice.toLocaleString()}
              </span>
            )}
          </div>
          
          {/* Color indicator */}
          {product.colorVariants && product.colorVariants.length > 0 ? (
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-gray-500">Colors:</span>
              <div className="flex gap-1">
                {product.colorVariants.slice(0, 4).map((variant, idx) => (
                  <div
                    key={idx}
                    className="w-4 h-4 rounded-full border border-gray-300 shadow-sm"
                    style={{ backgroundColor: variant.hexCode || '#f4f4f5' }}
                    title={variant.name}
                  />
                ))}
                {product.colorVariants.length > 4 && (
                  <span className="text-xs text-gray-500">+{product.colorVariants.length - 4}</span>
                )}
              </div>
            </div>
          ) : (
            <div className="text-xs text-gray-400">No color options</div>
          )}
        </CardContent>
        
        <CardFooter className="p-6 pt-0">
          <Button 
            className="w-full bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 rounded-full shadow-md hover:shadow-lg transition-all"
            onClick={() => onAddToCart(product)}
          >
            <ShoppingBag className="h-4 w-4 mr-2" />
            Add to Cart
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  );
}

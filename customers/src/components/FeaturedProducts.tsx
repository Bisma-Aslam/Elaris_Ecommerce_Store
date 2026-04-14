import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { motion } from 'motion/react';
import { Sparkles } from 'lucide-react';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from './ui/carousel';
import Autoplay from 'embla-carousel-autoplay';
import { useMemo, useRef } from 'react';
import { useAppContext } from '../contexts/AppContext';

interface FeaturedProductsProps {
  onViewProduct: (productId: number) => void;
}

export function FeaturedProducts({ onViewProduct }: FeaturedProductsProps) {
  const { products } = useAppContext();
  // Get featured products (best sellers)
  const featuredProducts = useMemo(
    () => products.filter((product) => product.isBestSeller).slice(0, 6),
    [products]
  );
  
  const plugin = useRef(
    Autoplay({ delay: 4000, stopOnInteraction: true })
  );

  return (
    <section className="py-20 bg-gradient-to-b from-white to-pink-50 relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-10 left-10 w-32 h-32 bg-pink-300 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-20 w-40 h-40 bg-purple-300 rounded-full blur-3xl"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.div 
          className="text-center mb-16"
          initial={{ opacity: 0, y: -20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-block mb-4">
            <span className="px-4 py-2 rounded-full bg-gradient-to-r from-pink-200 to-purple-200 text-purple-800 backdrop-blur-sm flex items-center gap-2 mx-auto w-fit">
              <Sparkles className="w-4 h-4" />
              Featured Collections
              <Sparkles className="w-4 h-4" />
            </span>
          </div>
          <h2 className="text-5xl text-transparent bg-clip-text bg-gradient-to-r from-pink-600 via-purple-500 to-pink-600 mb-4">
            Curated Just for You
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Handpicked selections from our master craftsmen, each piece tells a unique story of elegance and sophistication.
          </p>
        </motion.div>

        <div className="px-12">
          <Carousel
            opts={{
              align: "start",
              loop: true,
            }}
            plugins={[plugin.current]}
            className="w-full"
          >
            <CarouselContent>
              {featuredProducts.map((product, index) => (
                <CarouselItem key={product.id} className="md:basis-1/2 lg:basis-1/3">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1, duration: 0.5 }}
                    className="p-1"
                  >
                    <Card className="group cursor-pointer border-2 border-pink-100 hover:border-pink-300 hover:shadow-2xl transition-all duration-300 rounded-3xl overflow-hidden bg-white/80 backdrop-blur-sm">
                      <CardContent className="p-0">
                        <div className="relative overflow-hidden">
                          <ImageWithFallback
                            src={product.image}
                            alt={product.name}
                            className="w-full h-80 object-cover group-hover:scale-110 transition-transform duration-500"
                            onClick={() => onViewProduct(product.id)}
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-pink-900/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                          
                          {/* Sparkle effect on hover */}
                          <motion.div 
                            className="absolute top-4 right-4 text-white opacity-0 group-hover:opacity-100"
                            animate={{ 
                              rotate: [0, 360],
                              scale: [1, 1.2, 1]
                            }}
                            transition={{ duration: 2, repeat: Infinity }}
                          >
                            <Sparkles className="w-6 h-6" />
                          </motion.div>
                        </div>
                        <div className="p-6">
                          <div className="text-sm text-pink-600 mb-2 capitalize tracking-wide">{product.category}</div>
                          <h3 className="text-xl text-gray-900 mb-3 group-hover:text-pink-600 transition-colors">{product.name}</h3>
                          <div className="flex items-center justify-between">
                            <span className="text-2xl bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
                              Rs {product.price.toLocaleString()}
                            </span>
                            <Button 
                              variant="outline" 
                              size="sm"
                              className="border-2 border-pink-300 hover:bg-gradient-to-r hover:from-pink-500 hover:to-rose-500 hover:text-white hover:border-transparent rounded-full transition-all duration-300"
                              onClick={() => onViewProduct(product.id)}
                            >
                              View Details
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                </CarouselItem>
              ))}
              {featuredProducts.length === 0 && (
                <div className="w-full py-12 text-center text-sm text-gray-500">
                  No featured products available yet. Please check back soon.
                </div>
              )}
            </CarouselContent>
            <CarouselPrevious className="bg-white/90 hover:bg-white border-2 border-pink-200 text-pink-600 hover:text-pink-700 shadow-lg -left-4 lg:-left-6" />
            <CarouselNext className="bg-white/90 hover:bg-white border-2 border-pink-200 text-pink-600 hover:text-pink-700 shadow-lg -right-4 lg:-right-6" />
          </Carousel>
        </div>
      </div>
    </section>
  );
}

import { Button } from './ui/button';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { motion } from 'motion/react';
import { Sparkles, Heart, Star } from 'lucide-react';

interface HeroSectionProps {
  onNavigate: (page: string) => void;
}

export function HeroSection({ onNavigate }: HeroSectionProps) {
  const categories = [
    { image: 'https://images.unsplash.com/photo-1561151743-ee18310c2230?w=600&h=600&fit=crop', name: 'Rings', price: '1,299' },
    { image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600&h=600&fit=crop', name: 'Necklaces', price: '2,499' },
    { image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=600&h=600&fit=crop', name: 'Earrings', price: '899' },
    { image: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=600&h=600&fit=crop', name: 'Bracelets', price: '1,799' },
  ];

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-pink-50 via-rose-50 to-purple-50 py-20">
      {/* Floating decorative elements */}
      <motion.div 
        className="absolute top-20 left-10 text-pink-300 opacity-30"
        animate={{ 
          y: [0, -20, 0],
          rotate: [0, 10, 0]
        }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      >
        <Sparkles className="w-16 h-16" />
      </motion.div>
      <motion.div 
        className="absolute bottom-20 right-20 text-purple-300 opacity-30"
        animate={{ 
          y: [0, 20, 0],
          rotate: [0, -10, 0]
        }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      >
        <Heart className="w-20 h-20" />
      </motion.div>
      <motion.div 
        className="absolute top-1/2 right-1/4 text-rose-300 opacity-20"
        animate={{ 
          scale: [1, 1.2, 1],
          rotate: [0, 180, 360]
        }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      >
        <Star className="w-12 h-12" />
      </motion.div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              className="inline-block mb-4"
            >
              <span className="px-4 py-2 rounded-full bg-gradient-to-r from-pink-200 to-purple-200 text-purple-800 backdrop-blur-sm">
                ✨ Exquisite Jewelry Collection
              </span>
            </motion.div>
            
            <motion.h1 
              className="text-5xl lg:text-7xl text-transparent bg-clip-text bg-gradient-to-r from-pink-600 via-purple-500 to-pink-600 mb-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
            >
              Sparkle with<br />
              <span className="text-rose-600">Elegance</span>
            </motion.h1>
            
            <motion.p 
              className="text-lg text-gray-700 mb-8 max-w-md leading-relaxed"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
            >
              Discover our exquisite collection of handcrafted jewelry, designed to celebrate life's most precious moments with timeless beauty.
            </motion.p>
            
            <motion.div 
              className="flex flex-wrap gap-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.6 }}
            >
              <Button 
                size="lg" 
                className="bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 shadow-lg hover:shadow-xl transition-all duration-300 rounded-full px-8"
                onClick={() => onNavigate('rings')}
              >
                Shop Now
              </Button>
              <Button 
                variant="outline" 
                size="lg"
                className="border-2 border-pink-300 hover:bg-pink-50 rounded-full px-8 backdrop-blur-sm"
                onClick={() => onNavigate('collections')}
              >
                View Collection
              </Button>
            </motion.div>
          </motion.div>
          
          <motion.div 
            className="relative"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
          >
            {/* Grid of category images */}
            <div className="grid grid-cols-2 gap-4">
              {categories.map((category, index) => (
                <motion.div
                  key={category.name}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.5 + index * 0.1, duration: 0.5 }}
                  whileHover={{ scale: 1.05 }}
                  className="relative group cursor-pointer"
                  onClick={() => onNavigate(category.name.toLowerCase())}
                >
                  <div className="relative rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300">
                    <ImageWithFallback
                      src={category.image}
                      alt={category.name}
                      className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-pink-900/60 via-pink-900/20 to-transparent"></div>
                    <div className="absolute bottom-3 left-3 right-3 text-white">
                      <div className="text-sm opacity-90">{category.name}</div>
                      <div className="text-xs opacity-75">From Rs {category.price}</div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            <motion.div 
              className="absolute -top-6 -right-6 bg-gradient-to-br from-pink-400 to-purple-400 p-4 rounded-full shadow-xl"
              animate={{ 
                rotate: [0, 10, -10, 0],
                scale: [1, 1.1, 1]
              }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            >
              <Sparkles className="w-8 h-8 text-white" />
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

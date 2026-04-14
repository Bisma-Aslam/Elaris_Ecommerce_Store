import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { ArrowRight, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

interface CollectionsPageProps {
  onViewProduct: (productId: number) => void;
  onNavigate?: (page: string) => void;
}

export function CollectionsPage({ onViewProduct, onNavigate }: CollectionsPageProps) {
  // Map collection names to page routes
  const getCollectionRoute = (collectionName: string) => {
    const routeMap: { [key: string]: string } = {
      'Timeless Elegance': 'rings',
      'Modern Minimalist': 'necklaces', 
      'Vintage Romance': 'rings',
      'Statement Pieces': 'earrings',
      'Bridal Collection': 'rings',
      'Everyday Luxury': 'necklaces'
    };
    return routeMap[collectionName] || 'rings';
  };

  const handleExploreCollection = (collectionName: string) => {
    const route = getCollectionRoute(collectionName);
    if (onNavigate) {
      onNavigate(route);
    }
  };

  const collections = [
    {
      id: 1,
      name: "Eternal Elegance",
      description: "Timeless pieces that transcend trends, featuring classic designs in precious metals and stones.",
      image: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&h=600&fit=crop",
      itemCount: 24,
      priceRange: "Rs899 - Rs5,999",
      featured: true
    },
    {
      id: 2,
      name: "Modern Luxe",
      description: "Contemporary designs that make a statement, perfect for the modern jewelry enthusiast.",
      image: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800&h=600&fit=crop",
      itemCount: 18,
      priceRange: "Rs599 - Rs3,299",
      featured: false
    },
    {
      id: 3,
      name: "Vintage Romance",
      description: "Inspired by bygone eras, these pieces capture the romance and craftsmanship of vintage jewelry.",
      image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&h=600&fit=crop",
      itemCount: 31,
      priceRange: "Rs1,299 - Rs7,500",
      featured: true
    },
    {
      id: 4,
      name: "Nature's Poetry",
      description: "Organic forms and natural motifs come to life in this collection inspired by the beauty of nature.",
      image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&h=600&fit=crop",
      itemCount: 22,
      priceRange: "Rs799 - Rs4,199",
      featured: false
    },
    {
      id: 5,
      name: "Royal Heritage",
      description: "Majestic pieces fit for royalty, featuring the finest gemstones and exquisite craftsmanship.",
      image: "https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?w=800&h=600&fit=crop",
      itemCount: 15,
      priceRange: "Rs2,999 - Rs15,000",
      featured: true
    },
    {
      id: 6,
      name: "Everyday Elegance",
      description: "Sophisticated pieces designed for daily wear, combining comfort with timeless style.",
      image: "https://images.unsplash.com/photo-1543251825-9154da3fc2bd?w=800&h=600&fit=crop",
      itemCount: 35,
      priceRange: "Rs299 - Rs1,999",
      featured: false
    }
  ];

  const featuredCollections = collections.filter(collection => collection.featured);
  const regularCollections = collections.filter(collection => !collection.featured);

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 to-purple-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-pink-100 via-purple-100 to-rose-100 py-20 relative overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-10 left-10 w-40 h-40 bg-pink-300 rounded-full blur-3xl"></div>
          <div className="absolute bottom-10 right-10 w-32 h-32 bg-purple-300 rounded-full blur-3xl"></div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-block mb-4"
          >
            <span className="px-4 py-2 rounded-full bg-gradient-to-r from-pink-200 to-purple-200 text-purple-800 backdrop-blur-sm flex items-center gap-2 mx-auto w-fit">
              <Sparkles className="w-4 h-4" />
              Collections
              <Sparkles className="w-4 h-4" />
            </span>
          </motion.div>
          <motion.h1 
            className="text-4xl lg:text-5xl text-transparent bg-clip-text bg-gradient-to-r from-pink-600 via-purple-500 to-pink-600 mb-6"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.6 }}
          >
            Curated Collections
          </motion.h1>
          <motion.p 
            className="text-lg text-gray-700 max-w-3xl mx-auto"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
          >
            Explore our thoughtfully curated collections, each telling a unique story through exceptional craftsmanship and design.
          </motion.p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Featured Collections */}
        <div className="mb-16">
          <h2 className="text-3xl text-center text-transparent bg-clip-text bg-gradient-to-r from-pink-600 to-purple-600 mb-8">Featured Collections</h2>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {featuredCollections.map((collection, index) => (
              <motion.div
                key={collection.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1, duration: 0.5 }}
              >
                <Card className="group border-2 border-pink-100 hover:border-pink-300 hover:shadow-2xl transition-all duration-300 overflow-hidden rounded-3xl bg-white/80 backdrop-blur-sm">
                  <div className="relative">
                    <ImageWithFallback
                      src={collection.image}
                      alt={collection.name}
                      className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-pink-900/40 via-transparent to-transparent group-hover:from-pink-900/60 transition-all" />
                    <div className="absolute bottom-4 left-4 right-4">
                      <div className="bg-white/90 backdrop-blur-sm p-4 rounded-2xl">
                        <div className="flex justify-between items-center text-sm text-gray-600">
                          <span>💎 {collection.itemCount} pieces</span>
                          <span>{collection.priceRange}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <CardContent className="p-6">
                    <h3 className="text-xl text-gray-900 mb-3 group-hover:text-pink-600 transition-colors">
                      {collection.name}
                    </h3>
                    <p className="text-gray-600 mb-4 leading-relaxed">
                      {collection.description}
                    </p>
                    <Button 
                      className="w-full bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 rounded-full group"
                      onClick={() => handleExploreCollection(collection.name)}
                    >
                      Explore Collection
                      <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>

        {/* All Collections */}
        <div>
          <h2 className="text-3xl text-center text-transparent bg-clip-text bg-gradient-to-r from-pink-600 to-purple-600 mb-8">All Collections</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {regularCollections.map((collection, index) => (
              <motion.div
                key={collection.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1, duration: 0.5 }}
              >
                <Card className="group border-2 border-pink-100 hover:border-pink-300 hover:shadow-lg transition-all duration-300 overflow-hidden rounded-3xl bg-white/80 backdrop-blur-sm">
                  <div className="md:flex">
                    <div className="md:w-1/2">
                      <ImageWithFallback
                        src={collection.image}
                        alt={collection.name}
                        className="w-full h-48 md:h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <CardContent className="md:w-1/2 p-6 flex flex-col justify-center">
                      <h3 className="text-xl text-gray-900 mb-3 group-hover:text-pink-600 transition-colors">
                        {collection.name}
                      </h3>
                      <p className="text-gray-600 mb-4 text-sm leading-relaxed">
                        {collection.description}
                      </p>
                      <div className="flex justify-between items-center text-sm text-gray-500 mb-4">
                        <span>💎 {collection.itemCount} pieces</span>
                        <span>{collection.priceRange}</span>
                      </div>
                      <Button 
                        variant="outline" 
                        className="group border-2 border-pink-300 text-pink-600 hover:bg-gradient-to-r hover:from-pink-500 hover:to-purple-500 hover:text-white hover:border-transparent rounded-full"
                        onClick={() => handleExploreCollection(collection.name)}
                      >
                        View Collection
                        <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                      </Button>
                    </CardContent>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Newsletter Signup Section */}
        <motion.div 
          className="mt-20 bg-gradient-to-br from-pink-500 via-purple-500 to-pink-600 rounded-3xl p-12 text-center text-white relative overflow-hidden"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          <div className="absolute inset-0 opacity-20">
            <div className="absolute top-10 left-10 w-32 h-32 bg-white rounded-full blur-3xl"></div>
            <div className="absolute bottom-10 right-10 w-40 h-40 bg-white rounded-full blur-3xl"></div>
          </div>
          <div className="relative z-10">
            <h3 className="text-3xl mb-4">Stay Updated</h3>
            <p className="text-white/90 mb-6 max-w-2xl mx-auto">
              Be the first to discover new collections, exclusive designs, and special offers from Elaris.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-4 py-3 rounded-full text-black placeholder-black"
              />
              <Button className="bg-white text-pink-600 hover:bg-gray-100 rounded-full px-8">
                Subscribe
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

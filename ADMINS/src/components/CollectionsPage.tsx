import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { ArrowRight } from 'lucide-react';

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
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-amber-50 to-orange-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl lg:text-5xl font-serif text-gray-900 mb-6">
            Curated <span className="text-amber-800">Collections</span>
          </h1>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Explore our thoughtfully curated collections, each telling a unique story through exceptional craftsmanship and design.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Featured Collections */}
        <div className="mb-16">
          <h2 className="text-3xl font-serif text-gray-900 mb-8 text-center">Featured Collections</h2>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {featuredCollections.map((collection) => (
              <Card key={collection.id} className="group hover:shadow-xl transition-all duration-300 overflow-hidden">
                <div className="relative">
                  <ImageWithFallback
                    src={collection.image}
                    alt={collection.name}
                    className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors" />
                  <div className="absolute bottom-4 left-4 right-4">
                    <div className="bg-white/90 backdrop-blur-sm p-4 rounded-lg">
                      <div className="flex justify-between items-center text-sm text-gray-600 mb-1">
                        <span>{collection.itemCount} pieces</span>
                        <span>{collection.priceRange}</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <CardContent className="p-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-3 group-hover:text-amber-800 transition-colors">
                    {collection.name}
                  </h3>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    {collection.description}
                  </p>
                  <Button 
                    className="w-full bg-amber-800 hover:bg-amber-900 group"
                    onClick={() => handleExploreCollection(collection.name)}
                  >
                    Explore Collection
                    <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* All Collections */}
        <div>
          <h2 className="text-3xl font-serif text-gray-900 mb-8 text-center">All Collections</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {regularCollections.map((collection) => (
              <Card key={collection.id} className="group hover:shadow-lg transition-shadow overflow-hidden">
                <div className="md:flex">
                  <div className="md:w-1/2">
                    <ImageWithFallback
                      src={collection.image}
                      alt={collection.name}
                      className="w-full h-48 md:h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <CardContent className="md:w-1/2 p-6 flex flex-col justify-center">
                    <h3 className="text-xl font-semibold text-gray-900 mb-3 group-hover:text-amber-800 transition-colors">
                      {collection.name}
                    </h3>
                    <p className="text-gray-600 mb-4 text-sm leading-relaxed">
                      {collection.description}
                    </p>
                    <div className="flex justify-between items-center text-sm text-gray-500 mb-4">
                      <span>{collection.itemCount} pieces</span>
                      <span>{collection.priceRange}</span>
                    </div>
                    <Button 
                      variant="outline" 
                      className="group border-amber-800 text-amber-800 hover:bg-amber-800 hover:text-white"
                      onClick={() => handleExploreCollection(collection.name)}
                    >
                      View Collection
                      <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </CardContent>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Newsletter Signup Section */}
        <div className="mt-20 bg-gradient-to-r from-amber-800 to-amber-900 rounded-2xl p-12 text-center text-white">
          <h3 className="text-3xl font-serif mb-4">Stay Updated</h3>
          <p className="text-amber-100 mb-6 max-w-2xl mx-auto">
            Be the first to discover new collections, exclusive designs, and special offers from Elaris.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 px-4 py-3 rounded-lg text-gray-900 placeholder-gray-500"
            />
            <Button className="bg-white text-amber-800 hover:bg-gray-100">
              Subscribe
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
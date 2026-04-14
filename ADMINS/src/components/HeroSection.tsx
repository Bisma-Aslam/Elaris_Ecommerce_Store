import { Button } from './ui/button';
import { ImageWithFallback } from './figma/ImageWithFallback';
import exampleImage from 'figma:asset/dbd4b7be8765b49fa108e075f52bc6617cb99ecd.png';

interface HeroSectionProps {
  onNavigate: (page: string) => void;
}

export function HeroSection({ onNavigate }: HeroSectionProps) {
  return (
    <section className="bg-gradient-to-r from-amber-50 to-orange-50 py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <h1 className="text-5xl lg:text-6xl font-serif text-gray-900 mb-6">
              Find the Perfect<br />
              <span className="text-amber-800">Ring Mate</span>
            </h1>
            <p className="text-lg text-gray-600 mb-8 max-w-md">
              Discover our exquisite collection of handcrafted jewelry, designed to celebrate life's most precious moments.
            </p>
            <div className="flex space-x-4">
              <Button 
                size="lg" 
                className="bg-amber-800 hover:bg-amber-900"
                onClick={() => onNavigate('rings')}
              >
                Shop Rings
              </Button>
              <Button 
                variant="outline" 
                size="lg"
                onClick={() => onNavigate('collections')}
              >
                View Collection
              </Button>
            </div>
          </div>
          <div className="relative">
            <ImageWithFallback
              src="https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=600&h=600&fit=crop"
              alt="Luxury diamond ring"
              className="w-full h-96 object-cover rounded-lg shadow-2xl"
            />
            <div className="absolute -bottom-6 -left-6 bg-white p-6 rounded-lg shadow-lg">
              <div className="text-sm text-gray-500">Starting from</div>
              <div className="text-2xl font-semibold text-amber-800">Rs1,299</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
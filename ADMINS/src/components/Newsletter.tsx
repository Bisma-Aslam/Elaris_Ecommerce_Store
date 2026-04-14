import { Button } from './ui/button';
import { Input } from './ui/input';

export function Newsletter() {
  return (
    <section className="py-20 bg-gradient-to-r from-amber-800 to-orange-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-4xl font-serif text-white mb-4">Stay in Touch</h2>
          <p className="text-xl text-amber-100 mb-8 max-w-2xl mx-auto">
            Be the first to know about new collections, exclusive offers, and jewelry care tips.
          </p>
          <div className="max-w-md mx-auto">
            <div className="flex gap-4">
              <Input
                type="email"
                placeholder="Enter your email address"
                className="bg-white border-white text-gray-900 placeholder-gray-500"
              />
              <Button className="bg-white text-amber-800 hover:bg-gray-100 px-8">
                Subscribe
              </Button>
            </div>
            <p className="text-sm text-amber-100 mt-4">
              By subscribing, you agree to our Privacy Policy and Terms of Service.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
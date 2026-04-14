import { Button } from './ui/button';
import { Input } from './ui/input';
import { motion } from 'motion/react';
import { Mail, Sparkles } from 'lucide-react';

export function Newsletter() {
  return (
    <section className="py-20 bg-gradient-to-br from-pink-500 via-purple-500 to-pink-600 relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-10 left-10 w-40 h-40 bg-white rounded-full blur-3xl"></div>
        <div className="absolute bottom-10 right-10 w-32 h-32 bg-white rounded-full blur-3xl"></div>
      </div>
      
      <motion.div 
        className="absolute top-10 right-20 text-white/30"
        animate={{ 
          rotate: [0, 360],
          scale: [1, 1.2, 1]
        }}
        transition={{ duration: 8, repeat: Infinity }}
      >
        <Sparkles className="w-16 h-16" />
      </motion.div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.div 
          className="text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <motion.div
            animate={{ 
              y: [0, -10, 0]
            }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="inline-block mb-4"
          >
            <Mail className="w-16 h-16 text-white mx-auto" />
          </motion.div>
          
          <h2 className="text-5xl text-white mb-4">Stay in Touch</h2>
          <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
            Be the first to know about new collections, exclusive offers, and jewelry care tips. ✨
          </p>
          
          <motion.div 
            className="max-w-md mx-auto"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2, duration: 0.6 }}
          >
            <div className="flex gap-4">
              <Input
                type="email"
                placeholder="Enter your email address"
                className="bg-white/95 backdrop-blur-sm border-2 border-white/50 text-gray-900 placeholder-gray-500 rounded-full px-6 h-12 focus:ring-2 focus:ring-white"
              />
              <Button className="bg-white text-pink-600 hover:bg-gray-100 px-8 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 h-12">
                Subscribe
              </Button>
            </div>
            <p className="text-sm text-white/80 mt-4">
              By subscribing, you agree to our Privacy Policy and Terms of Service. 💖
            </p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

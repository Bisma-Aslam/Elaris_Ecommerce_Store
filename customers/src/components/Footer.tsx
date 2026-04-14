import { Facebook, Instagram, Twitter, Youtube, Gem } from 'lucide-react';
import { motion } from 'motion/react';

interface FooterProps {
  onNavigate: (page: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-gradient-to-br from-gray-900 via-purple-900 to-pink-900 text-white relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 left-1/4 w-40 h-40 bg-pink-500 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-1/4 w-32 h-32 bg-purple-500 rounded-full blur-3xl"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Company Info */}
          <motion.div 
            className="space-y-4"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h3 className="text-3xl text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-purple-400 flex items-center gap-2">
              <Gem className="w-6 h-6 text-pink-400" />
              ELARIS
            </h3>
            <p className="text-gray-300 leading-relaxed">
              Crafting exceptional jewelry since 1985. Each piece is a testament to our commitment to quality and elegance.
            </p>
            <div className="flex space-x-4">
              <motion.div whileHover={{ scale: 1.2, rotate: 5 }} transition={{ duration: 0.2 }}>
                <Facebook className="h-6 w-6 text-pink-400 hover:text-pink-300 cursor-pointer transition-colors" />
              </motion.div>
              <motion.div whileHover={{ scale: 1.2, rotate: -5 }} transition={{ duration: 0.2 }}>
                <Instagram className="h-6 w-6 text-pink-400 hover:text-pink-300 cursor-pointer transition-colors" />
              </motion.div>
              <motion.div whileHover={{ scale: 1.2, rotate: 5 }} transition={{ duration: 0.2 }}>
                <Twitter className="h-6 w-6 text-pink-400 hover:text-pink-300 cursor-pointer transition-colors" />
              </motion.div>
              <motion.div whileHover={{ scale: 1.2, rotate: -5 }} transition={{ duration: 0.2 }}>
                <Youtube className="h-6 w-6 text-pink-400 hover:text-pink-300 cursor-pointer transition-colors" />
              </motion.div>
            </div>
          </motion.div>

          {/* Shop */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <h4 className="text-lg mb-4 text-pink-300">Shop</h4>
            <ul className="space-y-2 text-gray-300">
              <li><button onClick={() => onNavigate('rings')} className="hover:text-pink-300 transition-colors text-left">Engagement Rings</button></li>
              <li><button onClick={() => onNavigate('rings')} className="hover:text-pink-300 transition-colors text-left">Wedding Bands</button></li>
              <li><button onClick={() => onNavigate('necklaces')} className="hover:text-pink-300 transition-colors text-left">Necklaces</button></li>
              <li><button onClick={() => onNavigate('earrings')} className="hover:text-pink-300 transition-colors text-left">Earrings</button></li>
              <li><button onClick={() => onNavigate('bracelets')} className="hover:text-pink-300 transition-colors text-left">Bracelets</button></li>
              <li><button onClick={() => onNavigate('collections')} className="hover:text-pink-300 transition-colors text-left">Collections</button></li>
            </ul>
          </motion.div>

          {/* Customer Service */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <h4 className="text-lg mb-4 text-pink-300">Customer Service</h4>
            <ul className="space-y-2 text-gray-300">
              <li><a href="#" className="hover:text-pink-300 transition-colors">Contact Us</a></li>
              <li><a href="#" className="hover:text-pink-300 transition-colors">Size Guide</a></li>
              <li><a href="#" className="hover:text-pink-300 transition-colors">Shipping Info</a></li>
              <li><a href="#" className="hover:text-pink-300 transition-colors">Returns & Exchanges</a></li>
              <li><a href="#" className="hover:text-pink-300 transition-colors">Jewelry Care</a></li>
              <li><a href="#" className="hover:text-pink-300 transition-colors">FAQ</a></li>
            </ul>
          </motion.div>

          {/* About */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <h4 className="text-lg mb-4 text-pink-300">About</h4>
            <ul className="space-y-2 text-gray-300">
              <li><a href="#" className="hover:text-pink-300 transition-colors">Our Story</a></li>
              <li><a href="#" className="hover:text-pink-300 transition-colors">Craftsmanship</a></li>
              <li><a href="#" className="hover:text-pink-300 transition-colors">Sustainability</a></li>
              <li><a href="#" className="hover:text-pink-300 transition-colors">Press</a></li>
              <li><a href="#" className="hover:text-pink-300 transition-colors">Careers</a></li>
              <li><a href="#" className="hover:text-pink-300 transition-colors">Privacy Policy</a></li>
            </ul>
          </motion.div>
        </div>

        <div className="border-t border-pink-800/30 mt-12 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-400 text-sm">
              © 2025 Elaris. All rights reserved. Made with 💖
            </p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <a href="#" className="text-gray-400 hover:text-pink-300 text-sm transition-colors">Terms of Service</a>
              <a href="#" className="text-gray-400 hover:text-pink-300 text-sm transition-colors">Privacy Policy</a>
              <a href="#" className="text-gray-400 hover:text-pink-300 text-sm transition-colors">Cookie Policy</a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

import { Search, ShoppingBag, Home, Heart, Menu, X, Gem } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { useAppContext } from '../contexts/AppContext';
import { useState } from 'react';
import { motion } from 'motion/react';

interface HeaderProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

export function Header({ currentPage, onNavigate }: HeaderProps) {
  const { state, dispatch } = useAppContext();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { id: 'rings', label: 'Rings' },
    { id: 'necklaces', label: 'Necklaces' },
    { id: 'earrings', label: 'Earrings' },
    { id: 'bracelets', label: 'Bracelets' },
    { id: 'collections', label: 'Collections' },
  ];

  const handleSearch = () => {
    dispatch({ type: 'TOGGLE_SEARCH' });
  };

  const handleCart = () => {
    dispatch({ type: 'TOGGLE_CART' });
  };

  const handleWishlist = () => {
    onNavigate('wishlist');
  };

  const handleHome = () => {
    onNavigate('home');
  };

  return (
    <header className="bg-white/80 backdrop-blur-xl border-b-2 border-pink-100 sticky top-0 z-40 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Mobile menu button */}
          <div className="md:hidden">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="hover:bg-pink-50"
            >
              {isMobileMenuOpen ? <X className="h-6 w-6 text-pink-600" /> : <Menu className="h-6 w-6 text-pink-600" />}
            </Button>
          </div>

          {/* Logo */}
          <motion.div 
            className="flex-shrink-0"
            whileHover={{ scale: 1.05 }}
            transition={{ duration: 0.2 }}
          >
            <button 
              onClick={() => onNavigate('home')}
              className="text-3xl text-transparent bg-clip-text bg-gradient-to-r from-pink-600 via-purple-500 to-pink-600 hover:from-pink-700 hover:via-purple-600 hover:to-pink-700 transition-all duration-300 flex items-center gap-2"
            >
              <Gem className="w-6 h-6 text-pink-500" />
              ELARIS
            </button>
          </motion.div>

          {/* Navigation */}
          <nav className="hidden md:flex space-x-8">
            {navItems.map((item) => (
              <motion.button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`transition-all duration-300 relative ${
                  currentPage === item.id 
                    ? 'text-pink-600' 
                    : 'text-gray-700 hover:text-pink-600'
                }`}
                whileHover={{ y: -2 }}
                transition={{ duration: 0.2 }}
              >
                {item.label}
                {currentPage === item.id && (
                  <motion.div 
                    className="absolute -bottom-1 left-0 right-0 h-0.5 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full"
                    layoutId="activeTab"
                  />
                )}
              </motion.button>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center space-x-2">
            <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={handleSearch}
                className="hover:bg-pink-50 text-gray-700 hover:text-pink-600"
              >
                <Search className="h-5 w-5" />
              </Button>
            </motion.div>
            
            <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={handleWishlist}
                className={`relative hover:bg-pink-50 ${currentPage === 'wishlist' ? 'text-pink-600' : 'text-gray-700 hover:text-pink-600'}`}
              >
                <Heart className={`h-5 w-5 ${currentPage === 'wishlist' ? 'fill-current' : ''}`} />
                {state.wishlist.length > 0 && (
                  <Badge className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs bg-gradient-to-r from-pink-500 to-rose-500 border-0">
                    {state.wishlist.length}
                  </Badge>
                )}
              </Button>
            </motion.div>
            
            <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={handleHome}
                className={`hover:bg-pink-50 ${currentPage === 'home' ? 'text-pink-600' : 'text-gray-700 hover:text-pink-600'}`}
              >
                <Home className="h-5 w-5" />
              </Button>
            </motion.div>
            
            <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={handleCart}
                className="relative hover:bg-pink-50 text-gray-700 hover:text-pink-600"
              >
                <ShoppingBag className="h-5 w-5" />
                {state.cart.length > 0 && (
                  <Badge className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs bg-gradient-to-r from-purple-500 to-pink-500 border-0">
                    {state.cart.reduce((sum, item) => sum + item.cartQuantity, 0)}
                  </Badge>
                )}
              </Button>
            </motion.div>
          </div>
        </div>

        {/* Mobile menu */}
        {isMobileMenuOpen && (
          <motion.div 
            className="md:hidden border-t-2 border-pink-100 py-4"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            <nav className="flex flex-col space-y-2">
              {navItems.map((item) => (
                <motion.button
                  key={item.id}
                  onClick={() => {
                    onNavigate(item.id);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`text-left px-4 py-3 transition-all duration-300 rounded-2xl ${
                    currentPage === item.id 
                      ? 'text-pink-600 bg-gradient-to-r from-pink-100 to-purple-100' 
                      : 'text-gray-700 hover:text-pink-600 hover:bg-pink-50'
                  }`}
                  whileHover={{ x: 5 }}
                  transition={{ duration: 0.2 }}
                >
                  {item.label}
                </motion.button>
              ))}
            </nav>
          </motion.div>
        )}
      </div>
    </header>
  );
}

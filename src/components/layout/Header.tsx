import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Search,
  Heart,
  ShoppingBag,
  User,
  Menu,
  X,
  ChevronDown,
  LogOut,
  Settings,
  Package,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useCart } from '../../contexts/CartContext';
import { useWishlist } from '../../contexts/WishlistContext';

const categories = [
  { name: 'Silk Sarees', slug: 'silk-sarees' },
  { name: 'Bridal Collection', slug: 'bridal-sarees' },
  { name: 'Designer Sarees', slug: 'designer-sarees' },
  { name: 'Party Wear', slug: 'party-wear' },
  { name: 'Traditional Sarees', slug: 'traditional-sarees' },
  { name: 'Cotton Sarees', slug: 'cotton-sarees' },
];

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const location = useLocation();
  const navigate = useNavigate();
  const { user, profile, signOut } = useAuth();
  const { itemCount } = useCart();
  const { itemCount: wishlistCount } = useWishlist();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsMenuOpen(false);
    setIsCategoryOpen(false);
    setIsProfileOpen(false);
  }, [location]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const isAdmin = profile?.role === 'admin';

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        isScrolled
          ? 'bg-white/95 backdrop-blur-md shadow-lg'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <div className="flex items-center gap-8">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>

            <Link to="/" className="flex items-center gap-2">
              <div className="w-10 h-10 bg-gradient-to-br from-maroon-900 to-gold-500 rounded-full flex items-center justify-center">
                <span className="text-white font-playfair font-bold text-xl">R</span>
              </div>
              <h1 className="font-playfair text-2xl font-bold hidden sm:block">
                <span className="text-maroon-900">Royal</span>
                <span className="text-gold-600"> Saree</span>
              </h1>
            </Link>
          </div>

          <nav className="hidden lg:flex items-center gap-8">
            <Link
              to="/"
              className={`nav-link ${location.pathname === '/' ? 'nav-link-active' : ''}`}
            >
              Home
            </Link>

            <div className="relative">
              <button
                onClick={() => setIsCategoryOpen(!isCategoryOpen)}
                className="nav-link flex items-center gap-1"
              >
                Categories
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${
                    isCategoryOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {isCategoryOpen && (
                <div className="absolute top-full left-0 mt-4 w-56 bg-white rounded-xl shadow-xl py-2 animate-fade-in border border-gray-100">
                  {categories.map((cat) => (
                    <Link
                      key={cat.slug}
                      to={`/products?category=${cat.slug}`}
                      className="block px-4 py-3 text-gray-700 hover:bg-maroon-50 hover:text-maroon-900 transition-colors"
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link
              to="/products?filter=new"
              className="nav-link relative"
            >
              New Arrivals
              <span className="absolute -top-2 -right-4 bg-gold-500 text-white text-xs px-2 py-0.5 rounded-full">
                NEW
              </span>
            </Link>

            <Link
              to="/products?filter=bestseller"
              className="nav-link"
            >
              Best Sellers
            </Link>

            {isAdmin && (
              <Link
                to="/admin"
                className="nav-link text-gold-600 font-semibold"
              >
                Admin
              </Link>
            )}
          </nav>

          <form
            onSubmit={handleSearch}
            className="hidden md:flex items-center max-w-sm flex-1 mx-8"
          >
            <div className="relative w-full">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search sarees..."
                className="search-input"
              />
            </div>
          </form>

          <div className="flex items-center gap-4">
            <Link
              to="/wishlist"
              className="relative p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <Heart className="w-6 h-6 text-gray-700" />
              {wishlistCount > 0 && (
                <span className="notification-badge">{wishlistCount}</span>
              )}
            </Link>

            <Link
              to="/cart"
              className="relative p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <ShoppingBag className="w-6 h-6 text-gray-700" />
              {itemCount > 0 && (
                <span className="notification-badge">{itemCount}</span>
              )}
            </Link>

            {user ? (
              <div className="relative">
                <button
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  className="flex items-center gap-2 p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  {profile?.avatar_url ? (
                    <img
                      src={profile.avatar_url}
                      alt={profile.full_name || ''}
                      className="w-8 h-8 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-8 h-8 bg-gradient-to-br from-maroon-900 to-gold-500 rounded-full flex items-center justify-center text-white font-semibold">
                      {profile?.full_name?.[0]?.toUpperCase() || 'U'}
                    </div>
                  )}
                </button>

                {isProfileOpen && (
                  <div className="absolute top-full right-0 mt-2 w-56 bg-white rounded-xl shadow-xl py-2 animate-fade-in border border-gray-100">
                    <div className="px-4 py-3 border-b border-gray-100">
                      <p className="font-semibold text-gray-800">
                        {profile?.full_name || 'User'}
                      </p>
                      <p className="text-sm text-gray-500">{profile?.email}</p>
                    </div>
                    <Link
                      to="/profile"
                      className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-maroon-50 hover:text-maroon-900 transition-colors"
                    >
                      <User className="w-5 h-5" />
                      My Profile
                    </Link>
                    <Link
                      to="/orders"
                      className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-maroon-50 hover:text-maroon-900 transition-colors"
                    >
                      <Package className="w-5 h-5" />
                      My Orders
                    </Link>
                    <Link
                      to="/wishlist"
                      className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-maroon-50 hover:text-maroon-900 transition-colors"
                    >
                      <Heart className="w-5 h-5" />
                      Wishlist
                    </Link>
                    {isAdmin && (
                      <Link
                        to="/admin"
                        className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-maroon-50 hover:text-maroon-900 transition-colors"
                      >
                        <Settings className="w-5 h-5" />
                        Admin Panel
                      </Link>
                    )}
                    <button
                      onClick={handleSignOut}
                      className="flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 transition-colors w-full"
                    >
                      <LogOut className="w-5 h-5" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="btn-primary text-sm px-6 py-2"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      </div>

      <div
        className={`lg:hidden fixed inset-0 bg-black/50 transition-opacity ${
          isMenuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setIsMenuOpen(false)}
      />

      <div
        className={`lg:hidden fixed top-0 left-0 h-full w-80 bg-white shadow-2xl transform transition-transform ${
          isMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-6">
          <div className="flex items-center justify-between mb-8">
            <h2 className="font-playfair text-xl font-bold text-maroon-900">
              Menu
            </h2>
            <button onClick={() => setIsMenuOpen(false)}>
              <X className="w-6 h-6" />
            </button>
          </div>

          <form onSubmit={handleSearch} className="mb-6">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search..."
                className="search-input"
              />
            </div>
          </form>

          <nav className="space-y-2">
            <Link
              to="/"
              className="block px-4 py-3 rounded-lg hover:bg-maroon-50 text-gray-700 font-medium"
            >
              Home
            </Link>

            <div className="border-t border-gray-100 pt-4 mt-4">
              <p className="text-sm font-semibold text-gray-400 uppercase tracking-wider px-4 mb-2">
                Categories
              </p>
              {categories.map((cat) => (
                <Link
                  key={cat.slug}
                  to={`/products?category=${cat.slug}`}
                  className="block px-4 py-2 text-gray-700 hover:bg-maroon-50 hover:text-maroon-900 transition-colors"
                >
                  {cat.name}
                </Link>
              ))}
            </div>

            <div className="border-t border-gray-100 pt-4 mt-4">
              <Link
                to="/products?filter=new"
                className="block px-4 py-3 rounded-lg hover:bg-maroon-50 text-gray-700 font-medium"
              >
                New Arrivals
              </Link>
              <Link
                to="/products?filter=bestseller"
                className="block px-4 py-3 rounded-lg hover:bg-maroon-50 text-gray-700 font-medium"
              >
                Best Sellers
              </Link>
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
}

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Eye, Star } from 'lucide-react';
import { useCart } from '../../contexts/CartContext';
import { useWishlist } from '../../contexts/WishlistContext';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import type { Database } from '../../lib/supabase';

type Product = Database['public']['Tables']['products']['Row'];

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem, isInCart } = useCart();
  const { addItem: addToWishlist, removeItem: removeFromWishlist, isInWishlist } = useWishlist();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isHovered, setIsHovered] = useState(false);
  const [loading, setLoading] = useState(false);

  const discountedPrice =
    product.price * (1 - product.discount_percentage / 100);

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      navigate('/login');
      return;
    }

    if (isInCart(product.id)) {
      navigate('/cart');
      return;
    }

    setLoading(true);
    try {
      await addItem(product.id, 1);
    } catch (error) {
      console.error('Error adding to cart:', error);
    }
    setLoading(false);
  };

  const handleWishlistToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      navigate('/login');
      return;
    }

    setLoading(true);
    try {
      if (isInWishlist(product.id)) {
        await removeFromWishlist(product.id);
      } else {
        await addToWishlist(product.id);
      }
    } catch (error) {
      console.error('Error updating wishlist:', error);
    }
    setLoading(false);
  };

  return (
    <div
      className="product-card card-premium group relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link to={`/product/${product.slug}`} className="block">
        <div className="relative overflow-hidden">
          <img
            src={product.images[0] || 'https://images.pexels.com/photos/10983764/pexels-photo-10983764.jpeg?auto=compress&cs=tinysrgb&w=800'}
            alt={product.name}
            className="product-card-image"
          />

          {product.discount_percentage > 0 && (
            <div className="absolute top-4 left-4 bg-gold-500 text-white px-3 py-1 rounded-full text-sm font-bold shadow-lg">
              {product.discount_percentage}% OFF
            </div>
          )}

          {product.is_new_arrival && (
            <div className="absolute top-4 right-4 bg-maroon-900 text-white px-3 py-1 rounded-full text-xs font-bold">
              NEW
            </div>
          )}

          <div
            className={`absolute inset-0 bg-black/40 flex items-center justify-center gap-4 transition-opacity duration-300 ${
              isHovered ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <button
              onClick={handleWishlistToggle}
              className={`w-12 h-12 rounded-full flex items-center justify-center transition-all transform hover:scale-110 ${
                isInWishlist(product.id)
                  ? 'bg-maroon-900 text-white'
                  : 'bg-white text-maroon-900'
              }`}
              title={isInWishlist(product.id) ? 'Remove from Wishlist' : 'Add to Wishlist'}
            >
              <Heart
                className={`w-5 h-5 ${isInWishlist(product.id) ? 'fill-current' : ''}`}
              />
            </button>

            <Link
              to={`/product/${product.slug}`}
              className="w-12 h-12 rounded-full bg-white text-maroon-900 flex items-center justify-center transition-all transform hover:scale-110"
              title="Quick View"
            >
              <Eye className="w-5 h-5" />
            </Link>
          </div>
        </div>

        <div className="p-6">
          <div className="flex items-center gap-1 mb-2">
            <div className="rating-stars">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-4 h-4 ${
                    i < Math.floor(product.rating)
                      ? 'star-filled fill-current'
                      : 'star-empty'
                  }`}
                />
              ))}
            </div>
            <span className="text-sm text-gray-500 ml-2">
              ({product.review_count})
            </span>
          </div>

          <h3 className="font-playfair text-lg font-semibold text-gray-800 mb-2 line-clamp-2 group-hover:text-maroon-900 transition-colors">
            {product.name}
          </h3>

          <p className="text-sm text-gray-500 mb-3">{product.fabric_type}</p>

          <div className="flex items-center justify-between">
            <div>
              <span className="text-xl font-bold text-maroon-900">
                ₹{discountedPrice.toLocaleString('en-IN')}
              </span>
              {product.discount_percentage > 0 && (
                <span className="text-sm text-gray-400 line-through ml-2">
                  ₹{product.price.toLocaleString('en-IN')}
                </span>
              )}
            </div>

            <button
              onClick={handleAddToCart}
              disabled={loading || product.stock_quantity === 0}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-all transform hover:scale-110 ${
                isInCart(product.id)
                  ? 'bg-green-500 text-white'
                  : 'bg-maroon-900 text-white hover:bg-maroon-800'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
              title={isInCart(product.id) ? 'Go to Cart' : 'Add to Cart'}
            >
              <ShoppingBag className="w-5 h-5" />
            </button>
          </div>

          {product.stock_quantity === 0 ? (
            <p className="text-red-500 text-sm mt-2 font-semibold">Out of Stock</p>
          ) : product.stock_quantity < 10 ? (
            <p className="text-amber-600 text-sm mt-2">
              Only {product.stock_quantity} left!
            </p>
          ) : null}
        </div>
      </Link>
    </div>
  );
}

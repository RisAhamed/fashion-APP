import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useWishlist } from '../contexts/WishlistContext';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../components/ui/Toast';

export function WishlistPage() {
  const navigate = useNavigate();
  const { items, loading, removeItem } = useWishlist();
  const { addItem } = useCart();
  const { user } = useAuth();
  const { showToast } = useToast();

  const handleMoveToCart = async (productId: string) => {
    try {
      await addItem(productId, 1);
      await removeItem(productId);
      showToast('Moved to cart!', 'success');
    } catch (error) {
      showToast('Failed to move to cart', 'error');
    }
  };

  const handleRemove = async (productId: string) => {
    try {
      await removeItem(productId);
      showToast('Removed from wishlist', 'success');
    } catch (error) {
      showToast('Failed to remove', 'error');
    }
  };

  if (!user) {
    navigate('/login');
    return null;
  }

  return (
    <div className="min-h-screen bg-ivory-50 pt-20">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-8">
          <h1 className="section-title">My Wishlist</h1>
          {items.length > 0 && (
            <p className="text-gray-600">{items.length} items saved</p>
          )}
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl overflow-hidden shadow-card">
                <div className="h-80 shimmer" />
                <div className="p-6 space-y-3">
                  <div className="h-4 w-20 shimmer rounded" />
                  <div className="h-6 shimmer rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-32 h-32 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Heart className="w-16 h-16 text-gray-400" />
            </div>
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">
              Your wishlist is empty
            </h2>
            <p className="text-gray-600 mb-8">
              Save items you love to your wishlist
            </p>
            <Link to="/products" className="btn-primary">
              Explore Collection
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {items.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl overflow-hidden shadow-card group"
              >
                <Link to={`/product/${item.products.slug}`}>
                  <div className="relative">
                    <img
                      src={item.products.images[0] || 'https://images.pexels.com/photos/10983764/pexels-photo-10983764.jpeg?auto=compress&cs=tinysrgb&w=800'}
                      alt={item.products.name}
                      className="w-full h-80 object-cover group-hover:scale-105 transition-transform duration-500"
                    />

                    {item.products.discount_percentage > 0 && (
                      <div className="absolute top-4 left-4 bg-gold-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                        {item.products.discount_percentage}% OFF
                      </div>
                    )}
                  </div>
                </Link>

                <div className="p-6">
                  <h3 className="font-playfair text-lg font-semibold text-gray-800 mb-2 line-clamp-2">
                    {item.products.name}
                  </h3>

                  <div className="flex items-baseline gap-2 mb-4">
                    <span className="text-xl font-bold text-maroon-900">
                      ₹
                      {(
                        item.products.price *
                        (1 - item.products.discount_percentage / 100)
                      ).toLocaleString('en-IN')}
                    </span>
                    {item.products.discount_percentage > 0 && (
                      <span className="text-sm text-gray-400 line-through">
                        ₹{item.products.price.toLocaleString('en-IN')}
                      </span>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleMoveToCart(item.product_id)}
                      className="flex-1 flex items-center justify-center gap-2 py-2 bg-maroon-900 text-white rounded-lg hover:bg-maroon-800 transition-colors"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      Add to Cart
                    </button>
                    <button
                      onClick={() => handleRemove(item.product_id)}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

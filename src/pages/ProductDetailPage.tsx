import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Heart,
  ShoppingBag,
  Star,
  Share2,
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  Check,
  Truck,
  Shield,
  RotateCcw,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useCart } from '../contexts/CartContext';
import { useWishlist } from '../contexts/WishlistContext';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../components/ui/Toast';
import { ProductCard } from '../components/products/ProductCard';
import type { Database } from '../lib/supabase';

type Product = Database['public']['Tables']['products']['Row'];

export function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addItem, isInCart } = useCart();
  const { addItem: addToWishlist, removeItem: removeFromWishlist, isInWishlist } = useWishlist();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentImage, setCurrentImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomPosition, setZoomPosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (slug) {
      fetchProduct();
    }
  }, [slug]);

  async function fetchProduct() {
    setLoading(true);
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('slug', slug)
      .maybeSingle();

    if (data) {
      setProduct(data);
      fetchRelatedProducts(data);
    } else {
      navigate('/products');
    }
    setLoading(false);
  }

  async function fetchRelatedProducts(productData: Product) {
    if (productData.category_id) {
      const { data } = await supabase
        .from('products')
        .select('*')
        .eq('category_id', productData.category_id)
        .neq('id', productData.id)
        .limit(4);

      setRelatedProducts(data || []);
    }
  }

  const handleAddToCart = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (isInCart(product!.id)) {
      navigate('/cart');
      return;
    }

    try {
      await addItem(product!.id, quantity);
      showToast('Added to cart!', 'success');
    } catch (error) {
      showToast('Failed to add to cart', 'error');
    }
  };

  const handleBuyNow = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    await handleAddToCart();
    navigate('/checkout');
  };

  const handleWishlistToggle = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    try {
      if (isInWishlist(product!.id)) {
        await removeFromWishlist(product!.id);
        showToast('Removed from wishlist', 'success');
      } else {
        await addToWishlist(product!.id);
        showToast('Added to wishlist!', 'success');
      }
    } catch (error) {
      showToast('Failed to update wishlist', 'error');
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isZoomed) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    setZoomPosition({ x, y });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-ivory-50 pt-20 flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-gold-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!product) return null;

  const discountedPrice = product.price * (1 - product.discount_percentage / 100);

  return (
    <div className="min-h-screen bg-ivory-50 pt-20">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-gray-600 mb-8">
          <Link to="/" className="hover:text-maroon-900">Home</Link>
          <ChevronRight className="w-4 h-4" />
          <Link to="/products" className="hover:text-maroon-900">Sarees</Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-maroon-900 font-semibold">{product.name}</span>
        </nav>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Images Section */}
          <div className="space-y-4">
            <div
              className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-white shadow-lg cursor-zoom-in"
              onMouseEnter={() => setIsZoomed(true)}
              onMouseLeave={() => setIsZoomed(false)}
              onMouseMove={handleMouseMove}
            >
              <img
                src={product.images[currentImage] || 'https://images.pexels.com/photos/10983764/pexels-photo-10983764.jpeg?auto=compress&cs=tinysrgb&w=800'}
                alt={product.name}
                className={`w-full h-full object-cover transition-transform duration-300 ${
                  isZoomed ? 'scale-150' : 'scale-100'
                }`}
                style={{
                  transformOrigin: `${zoomPosition.x}% ${zoomPosition.y}%`,
                }}
              />

              {product.discount_percentage > 0 && (
                <div className="absolute top-4 left-4 bg-gold-500 text-white px-4 py-2 rounded-lg font-bold text-lg shadow-lg">
                  {product.discount_percentage}% OFF
                </div>
              )}

              <button
                onClick={handleWishlistToggle}
                className={`absolute top-4 right-4 w-12 h-12 rounded-full flex items-center justify-center shadow-lg transition-all ${
                  isInWishlist(product.id)
                    ? 'bg-maroon-900 text-white'
                    : 'bg-white text-gray-700 hover:bg-maroon-900 hover:text-white'
                }`}
              >
                <Heart className={`w-6 h-6 ${isInWishlist(product.id) ? 'fill-current' : ''}`} />
              </button>
            </div>

            {/* Thumbnails */}
            {product.images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2">
                {product.images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentImage(index)}
                    className={`w-24 h-24 rounded-lg overflow-hidden flex-shrink-0 border-2 transition-all ${
                      currentImage === index
                        ? 'border-maroon-900 shadow-lg'
                        : 'border-transparent hover:border-gray-300'
                    }`}
                  >
                    <img
                      src={image}
                      alt={`${product.name} - ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              <p className="text-sm text-gold-600 font-semibold uppercase tracking-wider mb-2">
                {product.fabric_type}
              </p>
              <h1 className="font-playfair text-4xl font-bold text-maroon-900 mb-4">
                {product.name}
              </h1>

              <div className="flex items-center gap-4 mb-4">
                <div className="rating-stars">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-5 h-5 ${
                        i < Math.floor(product.rating)
                          ? 'text-gold-500 fill-current'
                          : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-gray-600">
                  {product.rating.toFixed(1)} ({product.review_count} reviews)
                </span>
              </div>

              <p className="text-gray-700 leading-relaxed">{product.description}</p>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm">
              <div className="flex items-baseline gap-4 mb-4">
                <span className="text-4xl font-bold text-maroon-900">
                  ₹{discountedPrice.toLocaleString('en-IN')}
                </span>
                {product.discount_percentage > 0 && (
                  <>
                    <span className="text-xl text-gray-400 line-through">
                      ₹{product.price.toLocaleString('en-IN')}
                    </span>
                    <span className="text-green-600 font-semibold">
                      Save ₹{(product.price - discountedPrice).toLocaleString('en-IN')}
                    </span>
                  </>
                )}
              </div>

              <p className="text-sm text-gray-500">
                Inclusive of all taxes
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <span className="text-gray-700 font-semibold w-32">Color:</span>
                <div className="flex items-center gap-3">
                  <div
                    className="w-8 h-8 rounded-full border-2 border-gray-300"
                    style={{
                      backgroundColor: product.color.toLowerCase(),
                    }}
                  />
                  <span className="text-gray-700">{product.color}</span>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <span className="text-gray-700 font-semibold w-32">Availability:</span>
                <span
                  className={`font-semibold ${
                    product.stock_quantity > 0 ? 'text-green-600' : 'text-red-600'
                  }`}
                >
                  {product.stock_quantity > 0
                    ? `In Stock (${product.stock_quantity} available)`
                    : 'Out of Stock'}
                </span>
              </div>

              <div className="flex items-center gap-4">
                <span className="text-gray-700 font-semibold w-32">Quantity:</span>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                    className="quantity-btn disabled:opacity-50"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <input
                    type="number"
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                    className="quantity-input"
                    min="1"
                    max={product.stock_quantity}
                  />
                  <button
                    onClick={() => setQuantity(Math.min(product.stock_quantity, quantity + 1))}
                    disabled={quantity >= product.stock_quantity}
                    className="quantity-btn disabled:opacity-50"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            <div className="flex gap-4">
              <button
                onClick={handleAddToCart}
                disabled={product.stock_quantity === 0}
                className={`flex-1 py-4 rounded-xl font-semibold text-lg transition-all flex items-center justify-center gap-3 ${
                  isInCart(product.id)
                    ? 'bg-green-500 text-white hover:bg-green-600'
                    : 'bg-maroon-900 text-white hover:bg-maroon-800'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                <ShoppingBag className="w-5 h-5" />
                {isInCart(product.id) ? 'Go to Cart' : 'Add to Cart'}
              </button>
              <button
                onClick={handleBuyNow}
                disabled={product.stock_quantity === 0}
                className="flex-1 btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Buy Now
              </button>
            </div>

            {/* Features */}
            <div className="grid grid-cols-3 gap-4 pt-6">
              <div className="text-center">
                <div className="w-12 h-12 bg-maroon-100 rounded-full flex items-center justify-center mx-auto mb-2">
                  <Truck className="w-6 h-6 text-maroon-900" />
                </div>
                <p className="text-sm font-semibold text-gray-700">Free Shipping</p>
                <p className="text-xs text-gray-500">Above ₹2000</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-maroon-100 rounded-full flex items-center justify-center mx-auto mb-2">
                  <RotateCcw className="w-6 h-6 text-maroon-900" />
                </div>
                <p className="text-sm font-semibold text-gray-700">Easy Returns</p>
                <p className="text-xs text-gray-500">7 Days Policy</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-maroon-100 rounded-full flex items-center justify-center mx-auto mb-2">
                  <Shield className="w-6 h-6 text-maroon-900" />
                </div>
                <p className="text-sm font-semibold text-gray-700">Authentic</p>
                <p className="text-xs text-gray-500">100% Genuine</p>
              </div>
            </div>

            <button className="flex items-center gap-2 text-gray-600 hover:text-maroon-900 transition-colors">
              <Share2 className="w-5 h-5" />
              Share this product
            </button>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mt-20">
            <h2 className="section-title mb-8">You May Also Like</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {relatedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

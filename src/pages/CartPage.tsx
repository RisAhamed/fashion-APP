import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Minus, Plus, ShoppingBag, ArrowRight, Tag, AlertCircle } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useToast } from '../components/ui/Toast';
import { useAuth } from '../contexts/AuthContext';

export function CartPage() {
  const navigate = useNavigate();
  const { items, loading, updateQuantity, removeItem, clearCart, subtotal } = useCart();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [couponCode, setCouponCode] = useState('');
  const [applyingCoupon, setApplyingCoupon] = useState(false);

  const gst = subtotal * 0.05;
  const shipping = subtotal >= 2000 ? 0 : 99;
  const total = subtotal + gst + shipping;

  const handleUpdateQuantity = async (itemId: string, quantity: number) => {
    if (quantity === 0) {
      await handleRemoveItem(itemId);
      return;
    }

    try {
      await updateQuantity(itemId, quantity);
    } catch (error) {
      showToast('Failed to update quantity', 'error');
    }
  };

  const handleRemoveItem = async (itemId: string) => {
    try {
      await removeItem(itemId);
      showToast('Item removed from cart', 'success');
    } catch (error) {
      showToast('Failed to remove item', 'error');
    }
  };

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;

    setApplyingCoupon(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));

    if (couponCode.toUpperCase() === 'ROYAL10') {
      showToast('Coupon applied! 10% discount', 'success');
    } else {
      showToast('Invalid coupon code', 'error');
    }

    setApplyingCoupon(false);
  };

  if (!user) {
    navigate('/login');
    return null;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-ivory-50 pt-20 flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-gold-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ivory-50 pt-20">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <h1 className="section-title mb-8">Shopping Cart</h1>

        {items.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-32 h-32 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <ShoppingBag className="w-16 h-16 text-gray-400" />
            </div>
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">
              Your cart is empty
            </h2>
            <p className="text-gray-600 mb-8">
              Looks like you haven't added any items to your cart yet
            </p>
            <Link to="/products" className="btn-primary">
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl p-6 shadow-card flex gap-6"
                >
                  <Link
                    to={`/product/${item.products.slug}`}
                    className="w-32 h-40 flex-shrink-0 rounded-lg overflow-hidden"
                  >
                    <img
                      src={item.products.images[0] || 'https://images.pexels.com/photos/10983764/pexels-photo-10983764.jpeg?auto=compress&cs=tinysrgb&w=400'}
                      alt={item.products.name}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    />
                  </Link>

                  <div className="flex-1">
                    <Link to={`/product/${item.products.slug}`}>
                      <h3 className="font-playfair text-lg font-semibold text-gray-800 hover:text-maroon-900 transition-colors">
                        {item.products.name}
                      </h3>
                    </Link>
                    <p className="text-sm text-gray-500 mt-1">{item.products.fabric_type}</p>
                    <p className="text-sm text-gray-500">Color: {item.products.color}</p>

                    <div className="flex items-center gap-2 mt-4">
                      <button
                        onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                        className="quantity-btn"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-12 text-center font-semibold text-lg">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                        disabled={item.quantity >= item.products.stock_quantity}
                        className="quantity-btn disabled:opacity-50"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-xl font-bold text-maroon-900">
                      ₹
                      {(
                        item.products.price *
                        (1 - item.products.discount_percentage / 100) *
                        item.quantity
                      ).toLocaleString('en-IN')}
                    </p>
                    {item.products.discount_percentage > 0 && (
                      <p className="text-sm text-gray-400 line-through">
                        ₹{(item.products.price * item.quantity).toLocaleString('en-IN')}
                      </p>
                    )}

                    <button
                      onClick={() => handleRemoveItem(item.id)}
                      className="mt-4 text-red-500 hover:text-red-700 transition-colors"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ))}

              <div className="flex justify-between items-center pt-4">
                <Link
                  to="/products"
                  className="flex items-center gap-2 text-maroon-900 font-semibold hover:gap-3 transition-all"
                >
                  <ArrowRight className="w-5 h-5 rotate-180" />
                  Continue Shopping
                </Link>
                <button
                  onClick={async () => {
                    await clearCart();
                    showToast('Cart cleared', 'success');
                  }}
                  className="text-red-500 hover:text-red-700 font-semibold transition-colors"
                >
                  Clear Cart
                </button>
              </div>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl p-6 shadow-card sticky top-24">
                <h2 className="font-playfair text-2xl font-semibold mb-6">
                  Order Summary
                </h2>

                <div className="space-y-4 mb-6">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Subtotal</span>
                    <span className="font-semibold">
                      ₹{subtotal.toLocaleString('en-IN')}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-gray-600">GST (5%)</span>
                    <span className="font-semibold">
                      ₹{gst.toLocaleString('en-IN')}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-gray-600">Shipping</span>
                    <span className="font-semibold">
                      {shipping === 0 ? (
                        <span className="text-green-600">FREE</span>
                      ) : (
                        `₹${shipping}`
                      )}
                    </span>
                  </div>

                  {subtotal < 2000 && (
                    <div className="bg-amber-50 rounded-lg p-3 flex items-start gap-2">
                      <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                      <p className="text-sm text-amber-700">
                        Add ₹{(2000 - subtotal).toLocaleString('en-IN')} more for free shipping!
                      </p>
                    </div>
                  )}
                </div>

                <form onSubmit={handleApplyCoupon} className="mb-6">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Have a coupon?
                  </label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="text"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value)}
                        placeholder="Enter code"
                        className="input-field pl-10 py-3"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={applyingCoupon}
                      className="px-6 py-3 bg-gray-100 rounded-xl font-semibold hover:bg-gray-200 transition-colors disabled:opacity-50"
                    >
                      Apply
                    </button>
                  </div>
                </form>

                <div className="border-t border-gray-200 pt-4 mb-6">
                  <div className="flex justify-between text-lg">
                    <span className="font-semibold">Total</span>
                    <span className="font-bold text-maroon-900 text-xl">
                      ₹{total.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 mt-1">
                    (Inclusive of all taxes)
                  </p>
                </div>

                <Link
                  to="/checkout"
                  className="btn-primary w-full text-center py-4 text-lg flex items-center justify-center gap-2"
                >
                  Proceed to Checkout
                  <ArrowRight className="w-5 h-5" />
                </Link>

                <div className="mt-6 flex items-center justify-center gap-4 text-gray-400">
                  <img
                    src="https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Visa_Inc._logo.svg/100px-Visa_Inc._logo.svg.png"
                    alt="Visa"
                    className="h-6"
                  />
                  <img
                    src="https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Mastercard-logo.svg/100px-Mastercard-logo.svg.png"
                    alt="Mastercard"
                    className="h-6"
                  />
                  <img
                    src="https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/UPI-Logo.svg/100px-UPI-Logo.svg.png"
                    alt="UPI"
                    className="h-6"
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

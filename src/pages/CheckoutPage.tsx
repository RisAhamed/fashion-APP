import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CreditCard,
  MapPin,
  ChevronRight,
  CheckCircle,
  Loader,
  AlertCircle,
  Plus,
  Edit2,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../components/ui/Toast';
import type { Database } from '../lib/supabase';

type Address = Database['public']['Tables']['addresses']['Row'];

export function CheckoutPage() {
  const navigate = useNavigate();
  const { items, subtotal, clearCart } = useCart();
  const { user, profile } = useAuth();
  const { showToast } = useToast();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState('');
  const [showAddressForm, setShowAddressForm] = useState(false);

  const [newAddress, setNewAddress] = useState({
    full_name: '',
    phone: '',
    house_number: '',
    street: '',
    city: '',
    state: '',
    pincode: '',
  });

  const gst = subtotal * 0.05;
  const shipping = subtotal >= 2000 ? 0 : 99;
  const total = subtotal + gst + shipping;

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (items.length === 0) {
      navigate('/cart');
      return;
    }

    fetchAddresses();
  }, [user, items]);

  async function fetchAddresses() {
    const { data } = await supabase
      .from('addresses')
      .select('*')
      .eq('user_id', user!.id)
      .order('is_default', { ascending: false });

    setAddresses(data || []);
    if (data && data.length > 0) {
      setSelectedAddress(data[0].id);
    }
  }

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data, error } = await supabase
        .from('addresses')
        .insert({
          ...newAddress,
          user_id: user!.id,
          is_default: addresses.length === 0,
        })
        .select()
        .maybeSingle();

      if (error) throw error;

      setAddresses([...addresses, data!]);
      setSelectedAddress(data!.id);
      setShowAddressForm(false);
      setNewAddress({
        full_name: '',
        phone: '',
        house_number: '',
        street: '',
        city: '',
        state: '',
        pincode: '',
      });
      showToast('Address added successfully', 'success');
    } catch (error) {
      showToast('Failed to add address', 'error');
    }

    setLoading(false);
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddress) {
      showToast('Please select a delivery address', 'warning');
      return;
    }

    if (!paymentMethod) {
      showToast('Please select a payment method', 'warning');
      return;
    }

    setLoading(true);

    try {
      const orderNumber = `RSB${Date.now()}`;

      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: user!.id,
          order_number: orderNumber,
          address_id: selectedAddress,
          payment_method: paymentMethod,
          payment_status: paymentMethod === 'cod' ? 'pending' : 'paid',
          subtotal,
          gst,
          shipping_charges: shipping,
          total,
        })
        .select()
        .maybeSingle();

      if (orderError) throw orderError;

      const orderItems = items.map((item) => ({
        order_id: order!.id,
        product_id: item.product_id,
        product_name: item.products.name,
        product_image: item.products.images[0],
        price: item.products.price * (1 - item.products.discount_percentage / 100),
        quantity: item.quantity,
      }));

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems);

      if (itemsError) throw itemsError;

      await clearCart();
      showToast('Order placed successfully!', 'success');
      navigate(`/orders/${order!.id}?success=true`);
    } catch (error) {
      console.error('Error placing order:', error);
      showToast('Failed to place order', 'error');
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-ivory-50 pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4">
        {/* Progress Steps */}
        <div className="flex items-center justify-center gap-4 mb-12">
          {[
            { num: 1, label: 'Address' },
            { num: 2, label: 'Payment' },
            { num: 3, label: 'Confirm' },
          ].map((s, i) => (
            <React.Fragment key={s.num}>
              <div className="checkout-step">
                <div
                  className={`checkout-step-circle ${
                    step >= s.num ? 'checkout-step-active' : 'checkout-step-inactive'
                  }`}
                >
                  {step > s.num ? <CheckCircle className="w-6 h-6" /> : s.num}
                </div>
                <span className="font-semibold">{s.label}</span>
              </div>
              {i < 2 && (
                <div className="w-16 h-0.5 bg-gray-200">
                  <div
                    className="h-full bg-maroon-900 transition-all"
                    style={{ width: step > s.num ? '100%' : '0%' }}
                  />
                </div>
              )}
            </React.Fragment>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Side - Steps Content */}
          <div className="lg:col-span-2">
            {/* Step 1: Address Selection */}
            {step === 1 && (
              <div className="space-y-6">
                <div className="bg-white rounded-2xl p-6 shadow-card">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="font-playfair text-2xl font-semibold">
                      Delivery Address
                    </h2>
                    <button
                      onClick={() => setShowAddressForm(!showAddressForm)}
                      className="flex items-center gap-2 text-maroon-900 font-semibold hover:underline"
                    >
                      <Plus className="w-5 h-5" />
                      Add New Address
                    </button>
                  </div>

                  {showAddressForm && (
                    <form onSubmit={handleAddAddress} className="bg-gray-50 rounded-xl p-6 mb-6 space-y-4">
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Full Name
                          </label>
                          <input
                            type="text"
                            value={newAddress.full_name}
                            onChange={(e) => setNewAddress({ ...newAddress, full_name: e.target.value })}
                            required
                            className="input-field"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Phone Number
                          </label>
                          <input
                            type="tel"
                            value={newAddress.phone}
                            onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
                            required
                            className="input-field"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          House Number / Building
                        </label>
                        <input
                          type="text"
                          value={newAddress.house_number}
                          onChange={(e) => setNewAddress({ ...newAddress, house_number: e.target.value })}
                          required
                          className="input-field"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          Street / Area
                        </label>
                        <input
                          type="text"
                          value={newAddress.street}
                          onChange={(e) => setNewAddress({ ...newAddress, street: e.target.value })}
                          required
                          className="input-field"
                        />
                      </div>

                      <div className="grid md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">
                            City
                          </label>
                          <input
                            type="text"
                            value={newAddress.city}
                            onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                            required
                            className="input-field"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">
                            State
                          </label>
                          <input
                            type="text"
                            value={newAddress.state}
                            onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                            required
                            className="input-field"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Pincode
                          </label>
                          <input
                            type="text"
                            value={newAddress.pincode}
                            onChange={(e) => setNewAddress({ ...newAddress, pincode: e.target.value })}
                            required
                            className="input-field"
                          />
                        </div>
                      </div>

                      <div className="flex gap-4">
                        <button type="submit" className="btn-primary">
                          Save Address
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowAddressForm(false)}
                          className="btn-outline"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}

                  {addresses.length === 0 ? (
                    <div className="text-center py-12">
                      <MapPin className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-600">No saved addresses. Add a new address to continue.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {addresses.map((address) => (
                        <label
                          key={address.id}
                          className={`block border-2 rounded-xl p-4 cursor-pointer transition-all ${
                            selectedAddress === address.id
                              ? 'border-maroon-900 bg-maroon-50'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <div className="flex items-start gap-4">
                            <input
                              type="radio"
                              name="address"
                              checked={selectedAddress === address.id}
                              onChange={() => setSelectedAddress(address.id)}
                              className="mt-1 w-5 h-5 text-maroon-900 focus:ring-maroon-900"
                            />
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <p className="font-semibold text-gray-800">
                                  {address.full_name}
                                </p>
                                {address.is_default && (
                                  <span className="text-xs bg-gold-100 text-gold-800 px-2 py-0.5 rounded-full">
                                    Default
                                  </span>
                                )}
                              </div>
                              <p className="text-gray-600 text-sm">
                                {address.house_number}, {address.street}
                              </p>
                              <p className="text-gray-600 text-sm">
                                {address.city}, {address.state} - {address.pincode}
                              </p>
                              <p className="text-gray-600 text-sm">
                                Phone: {address.phone}
                              </p>
                            </div>
                          </div>
                        </label>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  onClick={() => {
                    if (!selectedAddress) {
                      showToast('Please select an address', 'warning');
                      return;
                    }
                    setStep(2);
                  }}
                  disabled={!selectedAddress}
                  className="btn-primary w-full py-4 text-lg disabled:opacity-50"
                >
                  Continue to Payment <ChevronRight className="w-5 h-5 inline ml-2" />
                </button>
              </div>
            )}

            {/* Step 2: Payment Selection */}
            {step === 2 && (
              <div className="space-y-6">
                <div className="bg-white rounded-2xl p-6 shadow-card">
                  <h2 className="font-playfair text-2xl font-semibold mb-6">
                    Payment Method
                  </h2>

                  <div className="space-y-4">
                    {[
                      { id: 'card', label: 'Credit / Debit Card', icon: CreditCard },
                      { id: 'upi', label: 'UPI Payment', icon: CreditCard },
                      { id: 'netbanking', label: 'Net Banking', icon: CreditCard },
                      { id: 'cod', label: 'Cash on Delivery', icon: CreditCard },
                    ].map((method) => (
                      <label
                        key={method.id}
                        className={`block border-2 rounded-xl p-4 cursor-pointer transition-all ${
                          paymentMethod === method.id
                            ? 'border-maroon-900 bg-maroon-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <input
                            type="radio"
                            name="payment"
                            checked={paymentMethod === method.id}
                            onChange={() => setPaymentMethod(method.id)}
                            className="w-5 h-5 text-maroon-900 focus:ring-maroon-900"
                          />
                          <method.icon className="w-6 h-6 text-gray-600" />
                          <span className="font-semibold text-gray-800">{method.label}</span>
                        </div>
                      </label>
                    ))}
                  </div>

                  <div className="mt-6 p-4 bg-amber-50 rounded-xl flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-amber-700">
                      This is a demo application. No actual payment will be processed.
                      Select any payment method to proceed.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <button
                    onClick={() => setStep(1)}
                    className="btn-outline flex-1 py-4 text-lg"
                  >
                    <ChevronRight className="w-5 h-5 inline mr-2 rotate-180" />
                    Back to Address
                  </button>
                  <button
                    onClick={() => {
                      if (!paymentMethod) {
                        showToast('Please select a payment method', 'warning');
                        return;
                      }
                      setStep(3);
                    }}
                    disabled={!paymentMethod}
                    className="btn-primary flex-1 py-4 text-lg disabled:opacity-50"
                  >
                    Review Order <ChevronRight className="w-5 h-5 inline ml-2" />
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Order Confirmation */}
            {step === 3 && (
              <div className="space-y-6">
                <div className="bg-white rounded-2xl p-6 shadow-card">
                  <h2 className="font-playfair text-2xl font-semibold mb-6">
                    Review Your Order
                  </h2>

                  {/* Delivery Address Summary */}
                  <div className="border-b border-gray-200 pb-6 mb-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold text-gray-800">Delivery Address</h3>
                      <button
                        onClick={() => setStep(1)}
                        className="text-maroon-900 hover:underline flex items-center gap-1"
                      >
                        <Edit2 className="w-4 h-4" />
                        Edit
                      </button>
                    </div>
                    {selectedAddress && (
                      <p className="text-gray-600">
                        {addresses.find((a) => a.id === selectedAddress)?.full_name}
                        <br />
                        {addresses.find((a) => a.id === selectedAddress)?.house_number},{' '}
                        {addresses.find((a) => a.id === selectedAddress)?.street}
                        <br />
                        {addresses.find((a) => a.id === selectedAddress)?.city},{' '}
                        {addresses.find((a) => a.id === selectedAddress)?.state} -{' '}
                        {addresses.find((a) => a.id === selectedAddress)?.pincode}
                      </p>
                    )}
                  </div>

                  {/* Payment Method Summary */}
                  <div className="border-b border-gray-200 pb-6 mb-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold text-gray-800">Payment Method</h3>
                      <button
                        onClick={() => setStep(2)}
                        className="text-maroon-900 hover:underline flex items-center gap-1"
                      >
                        <Edit2 className="w-4 h-4" />
                        Edit
                      </button>
                    </div>
                    <p className="text-gray-600 capitalize font-semibold">
                      {paymentMethod === 'cod'
                        ? 'Cash on Delivery'
                        : paymentMethod === 'card'
                        ? 'Credit / Debit Card'
                        : paymentMethod === 'upi'
                        ? 'UPI Payment'
                        : 'Net Banking'}
                    </p>
                  </div>

                  {/* Order Items */}
                  <div>
                    <h3 className="font-semibold text-gray-800 mb-4">
                      Order Items ({items.length})
                    </h3>
                    <div className="space-y-4">
                      {items.map((item) => (
                        <div key={item.id} className="flex gap-4">
                          <img
                            src={item.products.images[0] || 'https://images.pexels.com/photos/10983764/pexels-photo-10983764.jpeg?auto=compress&cs=tinysrgb&w=100'}
                            alt={item.products.name}
                            className="w-16 h-20 object-cover rounded-lg"
                          />
                          <div className="flex-1">
                            <p className="font-semibold text-gray-800 line-clamp-1">
                              {item.products.name}
                            </p>
                            <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                          </div>
                          <p className="font-semibold text-maroon-900">
                            ₹
                            {(
                              item.products.price *
                              (1 - item.products.discount_percentage / 100) *
                              item.quantity
                            ).toLocaleString('en-IN')}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex gap-4">
                  <button
                    onClick={() => setStep(2)}
                    className="btn-outline flex-1 py-4 text-lg"
                  >
                    <ChevronRight className="w-5 h-5 inline mr-2 rotate-180" />
                    Back to Payment
                  </button>
                  <button
                    onClick={handlePlaceOrder}
                    disabled={loading}
                    className="btn-primary flex-1 py-4 text-lg disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <>
                        <Loader className="w-5 h-5 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        Place Order
                        <ChevronRight className="w-5 h-5" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Side - Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl p-6 shadow-card sticky top-24">
              <h2 className="font-playfair text-2xl font-semibold mb-6">
                Order Summary
              </h2>

              <div className="space-y-3 mb-6">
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
              </div>

              <div className="border-t border-gray-200 pt-4 mb-6">
                <div className="flex justify-between text-lg">
                  <span className="font-semibold">Total</span>
                  <span className="font-bold text-maroon-900 text-xl">
                    ₹{total.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

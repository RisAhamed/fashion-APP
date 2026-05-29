import React, { useState, useEffect } from 'react';
import { Search, Filter, Eye, Package, Truck, CheckCircle, XCircle } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useToast } from '../../components/ui/Toast';
import type { Database } from '../../lib/supabase';

type Order = Database['public']['Tables']['orders']['Row'] & {
  profiles: { full_name: string; email: string } | null;
  order_items: Database['public']['Tables']['order_items']['Row'][];
};

const statusOptions = [
  { value: 'pending', label: 'Pending' },
  { value: 'processing', label: 'Processing' },
  { value: 'packed', label: 'Packed' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'out_for_delivery', label: 'Out for Delivery' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
];

export function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const { showToast } = useToast();

  useEffect(() => {
    fetchOrders();
  }, []);

  async function fetchOrders() {
    const { data, error } = await supabase
      .from('orders')
      .select('*, profiles(full_name, email), order_items(*)')
      .order('created_at', { ascending: false });

    if (data) {
      setOrders(data as Order[]);
    }
    setLoading(false);
  }

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.order_number.toLowerCase().includes(search.toLowerCase()) ||
      order.profiles?.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      order.profiles?.email?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = !filterStatus || order.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const handleUpdateStatus = async (orderId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status: newStatus, updated_at: new Date().toISOString() })
        .eq('id', orderId);

      if (error) throw error;

      setOrders(
        orders.map((o) =>
          o.id === orderId ? { ...o, status: newStatus } : o
        )
      );

      if (selectedOrder?.id === orderId) {
        setSelectedOrder({ ...selectedOrder, status: newStatus });
      }

      showToast('Order status updated', 'success');
    } catch (error) {
      showToast('Failed to update status', 'error');
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'bg-amber-100 text-amber-700',
      processing: 'bg-blue-100 text-blue-700',
      packed: 'bg-purple-100 text-purple-700',
      shipped: 'bg-indigo-100 text-indigo-700',
      out_for_delivery: 'bg-cyan-100 text-cyan-700',
      delivered: 'bg-green-100 text-green-700',
      cancelled: 'bg-red-100 text-red-700',
    };
    return colors[status] || 'bg-gray-100 text-gray-700';
  };

  const getPaymentStatusColor = (status: string) => {
    return status === 'paid' ? 'text-green-600' : 'text-amber-600';
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatPrice = (price: number) => {
    return `₹${Number(price).toLocaleString('en-IN')}`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-16 h-16 border-4 border-gold-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="bg-white rounded-xl p-4 shadow-sm flex gap-4 flex-wrap">
        <div className="relative flex-1 min-w-64">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by order ID, customer name, or email..."
            className="input-field pl-12"
          />
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="input-field w-auto"
        >
          <option value="">All Status</option>
          {statusOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-xl">
          <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Package className="w-12 h-12 text-gray-400" />
          </div>
          <h3 className="text-xl font-semibold text-gray-800 mb-2">No orders found</h3>
          <p className="text-gray-600">
            {search || filterStatus
              ? 'Try adjusting your search or filter criteria'
              : 'Orders will appear here when customers place them'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-xl shadow-card overflow-hidden"
            >
              {/* Order Header */}
              <div className="p-4 bg-gray-50 border-b border-gray-100 flex items-center justify-between flex-wrap gap-4">
                <div className="flex items-center gap-6 flex-wrap">
                  <div>
                    <p className="text-xs text-gray-500 uppercase">Order ID</p>
                    <p className="font-semibold text-maroon-900">
                      {order.order_number}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase">Customer</p>
                    <p className="font-semibold text-gray-800">
                      {order.profiles?.full_name || 'Unknown'}
                    </p>
                    <p className="text-xs text-gray-500">
                      {order.profiles?.email}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase">Date</p>
                    <p className="text-sm text-gray-700">
                      {formatDate(order.created_at)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className={`status-badge ${getStatusColor(order.status)}`}>
                    {order.status.replace('_', ' ')}
                  </span>
                </div>
              </div>

              {/* Order Items */}
              <div className="p-4 border-b border-gray-100">
                <div className="flex gap-4 items-center flex-wrap">
                  {order.order_items.slice(0, 4).map((item) => (
                    <img
                      key={item.id}
                      src={item.product_image || 'https://images.pexels.com/photos/10983764/pexels-photo-10983764.jpeg?auto=compress&cs=tinysrgb&w=100'}
                      alt={item.product_name}
                      className="w-12 h-16 object-cover rounded"
                    />
                  ))}
                  <div className="text-center">
                    <p className="text-2xl font-bold text-maroon-900">
                      {formatPrice(order.total)}
                    </p>
                    <p className={`text-sm font-semibold ${getPaymentStatusColor(order.payment_status)}`}>
                      {order.payment_status.toUpperCase()}
                    </p>
                  </div>
                </div>
              </div>

              {/* Order Actions */}
              <div className="p-4 flex items-center justify-between flex-wrap gap-4">
                <div className="flex items-center gap-4">
                  <span className="text-sm text-gray-500">
                    Update Status:
                  </span>
                  <div className="flex items-center gap-2 flex-wrap">
                    {statusOptions.map((status) => (
                      <button
                        key={status.value}
                        onClick={() => handleUpdateStatus(order.id, status.value)}
                        disabled={order.status === status.value}
                        className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                          order.status === status.value
                            ? `status-badge ${getStatusColor(status.value)} opacity-100`
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        {status.label}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => setSelectedOrder(order)}
                  className="flex items-center gap-2 text-maroon-900 font-semibold hover:underline"
                >
                  <Eye className="w-4 h-4" />
                  View Details
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="modal-overlay">
          <div className="modal-content max-w-3xl">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-2xl font-semibold text-gray-800">Order Details</h2>
              <button onClick={() => setSelectedOrder(null)}>
                <X className="w-6 h-6 text-gray-400 hover:text-gray-600" />
              </button>
            </div>
            <div className="p-6 space-y-6">
              <div className="grid md:grid-cols-3 gap-6">
                <div className="p-4 bg-gray-50 rounded-xl">
                  <p className="text-xs text-gray-500 uppercase mb-1">Order ID</p>
                  <p className="font-semibold text-maroon-900">
                    {selectedOrder.order_number}
                  </p>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl">
                  <p className="text-xs text-gray-500 uppercase mb-1">Date</p>
                  <p className="font-semibold text-gray-800">
                    {formatDate(selectedOrder.created_at)}
                  </p>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl">
                  <p className="text-xs text-gray-500 uppercase mb-1">Status</p>
                  <span className={`status-badge ${getStatusColor(selectedOrder.status)}`}>
                    {selectedOrder.status.replace('_', ' ')}
                  </span>
                </div>
              </div>

              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-xs text-gray-500 uppercase mb-2">Items</p>
                <div className="space-y-3">
                  {selectedOrder.order_items.map((item) => (
                    <div key={item.id} className="flex items-center gap-4">
                      <img
                        src={item.product_image || 'https://images.pexels.com/photos/10983764/pexels-photo-10983764.jpeg?auto=compress&cs=tinysrgb&w=100'}
                        alt={item.product_name}
                        className="w-16 h-20 object-cover rounded"
                      />
                      <div>
                        <p className="font-semibold text-gray-800">
                          {item.product_name}
                        </p>
                        <p className="text-sm text-gray-500">
                          Qty: {item.quantity} x {formatPrice(item.price)}
                        </p>
                      </div>
                      <p className="ml-auto font-semibold text-maroon-900">
                        {formatPrice(item.price * item.quantity)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-xs text-gray-500 uppercase mb-2">Payment</p>
                <p className="font-semibold text-gray-800 capitalize">
                  {selectedOrder.payment_method}
                </p>
                <p className={`font-semibold ${getPaymentStatusColor(selectedOrder.payment_status)}`}>
                  {selectedOrder.payment_status.toUpperCase()}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function X({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}

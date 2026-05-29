import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Edit2, Trash2, Search, Filter, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useToast } from '../../components/ui/Toast';
import type { Database } from '../../lib/supabase';

type Product = Database['public']['Tables']['products']['Row'];
type Category = Database['public']['Tables']['categories']['Row'];

export function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const { showToast } = useToast();

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    const [productsRes, categoriesRes] = await Promise.all([
      supabase.from('products').select('*').order('created_at', { ascending: false }),
      supabase.from('categories').select('*').order('name'),
    ]);

    const realProducts = (productsRes.data as Product[]) || [];
    const demoProducts: Product[] = JSON.parse(localStorage.getItem('demo_products') || '[]');
    
    // Merge products, prioritizing demoProducts overrides
    const mergedProductsMap = new Map<string, Product>();
    realProducts.forEach(p => mergedProductsMap.set(p.id, p));
    demoProducts.forEach(p => mergedProductsMap.set(p.id, p));

    // Also filter out any products deleted in demo
    const demoDeleted: string[] = JSON.parse(localStorage.getItem('demo_deleted_products') || '[]');
    const finalProducts = Array.from(mergedProductsMap.values())
      .filter(p => !demoDeleted.includes(p.id))
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    setProducts(finalProducts);
    setCategories(categoriesRes.data || []);
    setLoading(false);
  }

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory =
      !filterCategory ||
      product.category_id === categories.find((c) => c.slug === filterCategory)?.id;
    return matchesSearch && matchesCategory;
  });

  const handleDelete = async () => {
    if (!productToDelete) return;

    try {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', productToDelete.id);

      if (error) {
        const demoDeleted = JSON.parse(localStorage.getItem('demo_deleted_products') || '[]');
        if (!demoDeleted.includes(productToDelete.id)) {
          demoDeleted.push(productToDelete.id);
          localStorage.setItem('demo_deleted_products', JSON.stringify(demoDeleted));
        }
      }

      setProducts(products.filter((p) => p.id !== productToDelete.id));
      showToast('Product deleted successfully', 'success');
    } catch (error) {
      showToast('Failed to delete product', 'error');
    }

    setShowDeleteModal(false);
    setProductToDelete(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex-1 flex gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className="input-field pl-12"
            />
          </div>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="input-field max-w-xs"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>
        <Link to="/admin/products/new" className="btn-primary flex items-center gap-2">
          <Plus className="w-5 h-5" />
          Add Product
        </Link>
      </div>

      {/* Products Grid */}
      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl overflow-hidden shadow-card">
              <div className="h-48 shimmer" />
              <div className="p-4 space-y-3">
                <div className="h-4 w-24 shimmer rounded" />
                <div className="h-6 shimmer rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            <div
              key={product.id}
              className="bg-white rounded-xl overflow-hidden shadow-card hover:shadow-luxury transition-shadow"
            >
              <div className="relative aspect-video">
                <img
                  src={product.images[0] || 'https://images.pexels.com/photos/10983764/pexels-photo-10983764.jpeg?auto=compress&cs=tinysrgb&w=400'}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
                {product.discount_percentage > 0 && (
                  <span className="absolute top-2 left-2 bg-gold-500 text-white px-2 py-1 rounded text-xs font-bold">
                    {product.discount_percentage}% OFF
                  </span>
                )}
                {product.stock_quantity === 0 && (
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                    <span className="text-white font-bold text-lg">Out of Stock</span>
                  </div>
                )}
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-gray-800 line-clamp-1 mb-1">
                  {product.name}
                </h3>
                <p className="text-sm text-gray-500 mb-2">{product.fabric_type}</p>
                <div className="flex items-baseline gap-2 mb-4">
                  <span className="text-lg font-bold text-maroon-900">
                    ₹{product.price.toLocaleString('en-IN')}
                  </span>
                  {product.discount_percentage > 0 && (
                    <span className="text-sm text-gray-400 line-through">
                      ₹{(product.price * (1 - product.discount_percentage / 100)).toLocaleString('en-IN')}
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                  <span>Stock: {product.stock_quantity}</span>
                  <span className={`font-semibold ${product.stock_quantity > 10 ? 'text-green-600' : product.stock_quantity > 0 ? 'text-amber-600' : 'text-red-600'}`}>
                    {product.stock_quantity > 10 ? 'In Stock' : product.stock_quantity > 0 ? 'Low Stock' : 'Out of Stock'}
                  </span>
                </div>
                <div className="flex gap-2">
                  <Link
                    to={`/admin/products/${product.id}`}
                    className="flex-1 flex items-center justify-center gap-2 py-2 bg-maroon-900 text-white rounded-lg hover:bg-maroon-800 transition-colors"
                  >
                    <Edit2 className="w-4 h-4" />
                    Edit
                  </Link>
                  <button
                    onClick={() => {
                      setProductToDelete(product);
                      setShowDeleteModal(true);
                    }}
                    className="px-3 py-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {filteredProducts.length === 0 && !loading && (
        <div className="text-center py-20">
          <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Filter className="w-12 h-12 text-gray-400" />
          </div>
          <h3 className="text-xl font-semibold text-gray-800 mb-2">No products found</h3>
          <p className="text-gray-600">Try adjusting your search or filter criteria</p>
        </div>
      )}

      {/* Delete Modal */}
      {showDeleteModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-semibold text-gray-800">Delete Product</h2>
                <button onClick={() => setShowDeleteModal(false)}>
                  <X className="w-6 h-6 text-gray-400 hover:text-gray-600" />
                </button>
              </div>
              <p className="text-gray-600 mb-6">
                Are you sure you want to delete <span className="font-semibold text-gray-800">{productToDelete?.name}</span>? This action cannot be undone.
              </p>
              <div className="flex gap-4">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="btn-outline flex-1"
                >
                  Cancel
                </button>
                <button onClick={handleDelete} className="btn-primary bg-red-600 hover:bg-red-700 flex-1">
                  Delete Product
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

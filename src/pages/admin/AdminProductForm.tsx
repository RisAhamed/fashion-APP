import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Save, Loader, X, Upload } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useToast } from '../../components/ui/Toast';
import type { Database } from '../../lib/supabase';

type Product = Database['public']['Tables']['products']['Row'];
type Category = Database['public']['Tables']['categories']['Row'];

const fabricTypes = [
  'Silk', 'Cotton', 'Art Silk', 'Chiffon', 'Georgette', 'Organza', 'Tussar Silk', 'Pashmina Silk', 'Linen',
];

const colors = [
  'Red', 'Maroon', 'Green', 'Black', 'Pink', 'Blue', 'Gold', 'Cream', 'Beige', 'Purple', 'Orange', 'Yellow', 'White', 'Multi',
];

export function AdminProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [product, setProduct] = useState<Partial<Product>>({
    name: '',
    slug: '',
    description: '',
    price: 0,
    discount_percentage: 0,
    category_id: '',
    fabric_type: 'Silk',
    stock_quantity: 0,
    color: 'Maroon',
    rating: 4.5,
    review_count: 0,
    images: [],
    is_featured: false,
    is_new_arrival: false,
    is_bestseller: false,
  });
  const [imageUrl, setImageUrl] = useState('');

  useEffect(() => {
    fetchCategories();
    if (id) {
      fetchProduct(id);
    }
  }, [id]);

  useEffect(() => {
    if (product.name && !id) {
      const slug = product.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      setProduct({ ...product, slug });
    }
  }, [product.name]);

  async function fetchCategories() {
    const { data } = await supabase.from('categories').select('*').order('name');
    setCategories(data || []);
  }

  async function fetchProduct(productId: string) {
    setLoading(true);
    const demoProducts = JSON.parse(localStorage.getItem('demo_products') || '[]');
    const demoProduct = demoProducts.find((p: Product) => p.id === productId);

    if (demoProduct) {
      setProduct(demoProduct);
      setLoading(false);
      return;
    }

    const { data } = await supabase
      .from('products')
      .select('*')
      .eq('id', productId)
      .maybeSingle();

    if (data) {
      setProduct(data);
    }
    setLoading(false);
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (id) {
        const { error } = await supabase
          .from('products')
          .update({
            ...product,
            updated_at: new Date().toISOString(),
          })
          .eq('id', id);

        if (error) {
          // Fallback to localStorage for demo admin
          const demoProducts = JSON.parse(localStorage.getItem('demo_products') || '[]');
          const updatedIndex = demoProducts.findIndex((p: Product) => p.id === id);
          if (updatedIndex > -1) {
            demoProducts[updatedIndex] = { ...demoProducts[updatedIndex], ...product, updated_at: new Date().toISOString() };
          } else {
            demoProducts.push({ ...product, id, updated_at: new Date().toISOString() });
          }
          localStorage.setItem('demo_products', JSON.stringify(demoProducts));
        }
        showToast('Product updated successfully', 'success');
      } else {
        const newProduct = { ...product, id: crypto.randomUUID(), created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
        const { error } = await supabase.from('products').insert(newProduct);

        if (error) {
          // Fallback to localStorage for demo admin
          const demoProducts = JSON.parse(localStorage.getItem('demo_products') || '[]');
          demoProducts.push(newProduct);
          localStorage.setItem('demo_products', JSON.stringify(demoProducts));
        }
        showToast('Product added successfully', 'success');
      }

      navigate('/admin/products');
    } catch (error) {
      showToast('Failed to save product', 'error');
    }

    setLoading(false);
  };

  const handleAddImage = () => {
    if (imageUrl.trim()) {
      setProduct({
        ...product,
        images: [...(product.images || []), imageUrl.trim()],
      });
      setImageUrl('');
    }
  };

  const handleRemoveImage = (index: number) => {
    const newImages = [...(product.images || [])];
    newImages.splice(index, 1);
    setProduct({ ...product, images: newImages });
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <Link
          to="/admin/products"
          className="flex items-center gap-2 text-maroon-900 hover:underline mb-4"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Products
        </Link>
        <h1 className="section-title">
          {id ? 'Edit Product' : 'Add New Product'}
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-2xl p-6 shadow-card">
          <h2 className="text-xl font-semibold mb-6">Basic Information</h2>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Product Name *
              </label>
              <input
                type="text"
                value={product.name || ''}
                onChange={(e) => setProduct({ ...product, name: e.target.value })}
                required
                placeholder="e.g., Royal Banarasi Silk Saree"
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Slug *
              </label>
              <input
                type="text"
                value={product.slug || ''}
                onChange={(e) => setProduct({ ...product, slug: e.target.value })}
                required
                placeholder="product-url-slug"
                className="input-field"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Description *
              </label>
              <textarea
                value={product.description || ''}
                onChange={(e) => setProduct({ ...product, description: e.target.value })}
                required
                rows={4}
                placeholder="Detailed product description..."
                className="input-field"
              />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-card">
          <h2 className="text-xl font-semibold mb-6">Pricing & Inventory</h2>

          <div className="grid md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Price (₹) *
              </label>
              <input
                type="number"
                value={product.price || ''}
                onChange={(e) => setProduct({ ...product, price: parseFloat(e.target.value) })}
                required
                min="0"
                step="0.01"
                placeholder="0.00"
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Discount (%)
              </label>
              <input
                type="number"
                value={product.discount_percentage || 0}
                onChange={(e) => setProduct({ ...product, discount_percentage: parseInt(e.target.value) })}
                min="0"
                max="100"
                placeholder="0"
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Stock Quantity *
              </label>
              <input
                type="number"
                value={product.stock_quantity || 0}
                onChange={(e) => setProduct({ ...product, stock_quantity: parseInt(e.target.value) })}
                required
                min="0"
                placeholder="0"
                className="input-field"
              />
            </div>
          </div>

          {product.discount_percentage && product.discount_percentage > 0 && (
            <div className="mt-4 p-4 bg-green-50 rounded-xl">
              <p className="text-green-700">
                Discounted Price: ₹
                {(
                  (product.price || 0) *
                  (1 - (product.discount_percentage || 0) / 100)
                ).toLocaleString('en-IN')}
              </p>
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-card">
          <h2 className="text-xl font-semibold mb-6">Category & Attributes</h2>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Category *
              </label>
              <select
                value={product.category_id || ''}
                onChange={(e) => setProduct({ ...product, category_id: e.target.value })}
                required
                className="input-field"
              >
                <option value="">Select Category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Fabric Type *
              </label>
              <select
                value={product.fabric_type || 'Silk'}
                onChange={(e) => setProduct({ ...product, fabric_type: e.target.value })}
                className="input-field"
              >
                {fabricTypes.map((fabric) => (
                  <option key={fabric} value={fabric}>
                    {fabric}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Color *
              </label>
              <select
                value={product.color || 'Maroon'}
                onChange={(e) => setProduct({ ...product, color: e.target.value })}
                className="input-field"
              >
                {colors.map((color) => (
                  <option key={color} value={color}>
                    {color}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Initial Rating
              </label>
              <input
                type="number"
                value={product.rating || 4.5}
                onChange={(e) => setProduct({ ...product, rating: parseFloat(e.target.value) })}
                min="0"
                max="5"
                step="0.1"
                className="input-field"
              />
            </div>
          </div>

          <div className="mt-6 space-y-3">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={product.is_featured || false}
                onChange={(e) => setProduct({ ...product, is_featured: e.target.checked })}
                className="w-5 h-5 text-maroon-900 focus:ring-maroon-900 rounded"
              />
              <span className="text-gray-700">Featured Product</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={product.is_new_arrival || false}
                onChange={(e) => setProduct({ ...product, is_new_arrival: e.target.checked })}
                className="w-5 h-5 text-maroon-900 focus:ring-maroon-900 rounded"
              />
              <span className="text-gray-700">New Arrival</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={product.is_bestseller || false}
                onChange={(e) => setProduct({ ...product, is_bestseller: e.target.checked })}
                className="w-5 h-5 text-maroon-900 focus:ring-maroon-900 rounded"
              />
              <span className="text-gray-700">Best Seller</span>
            </label>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-card">
          <h2 className="text-xl font-semibold mb-6">Product Images</h2>

          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Image URL
            </label>
            <div className="flex gap-2">
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://example.com/image.jpg"
                className="input-field flex-1"
              />
              <button
                type="button"
                onClick={handleAddImage}
                className="btn-secondary"
              >
                <Upload className="w-4 h-4" />
                Add
              </button>
            </div>
            <p className="text-sm text-gray-500 mt-1">
              Use Pexels URLs or other direct image URLs
            </p>
          </div>

          {product.images && product.images.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {product.images.map((img, index) => (
                <div key={index} className="relative group">
                  <img
                    src={img}
                    alt={`Product ${index + 1}`}
                    className="w-full h-32 object-cover rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(index)}
                    className="absolute top-2 right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex gap-4">
          <Link to="/admin/products" className="btn-outline flex-1 text-center py-4">
            Cancel
          </Link>
          <button
            type="submit"
            disabled={loading}
            className="btn-primary flex-1 py-4 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader className="w-5 h-5 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-5 h-5" />
                Save Product
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

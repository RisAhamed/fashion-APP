import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, ChevronDown, Grid, LayoutList, X, Star } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { ProductCard } from '../components/products/ProductCard';
import type { Database } from '../lib/supabase';

type Product = Database['public']['Tables']['products']['Row'];
type Category = Database['public']['Tables']['categories']['Row'];

const colors = [
  'Red', 'Maroon', 'Green', 'Black', 'Pink', 'Blue', 'Gold', 'Cream', 'Beige', 'Purple',
];

const fabricTypes = [
  'Silk', 'Cotton', 'Art Silk', 'Chiffon', 'Georgette', 'Organza', 'Tussar Silk', 'Pashmina Silk', 'Linen',
];

const sortOptions = [
  { value: 'featured', label: 'Featured' },
  { value: 'newest', label: 'Newest Arrivals' },
  { value: 'price_low', label: 'Price: Low to High' },
  { value: 'price_high', label: 'Price: High to Low' },
  { value: 'rating', label: 'Highest Rated' },
  { value: 'popularity', label: 'Best Selling' },
];

export function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const [filters, setFilters] = useState({
    category: searchParams.get('category') || '',
    priceMin: '',
    priceMax: '',
    color: '',
    fabric: '',
    rating: '',
    inStock: false,
    sort: searchParams.get('sort') || 'featured',
    search: searchParams.get('search') || '',
    filter: searchParams.get('filter') || '',
  });

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [filters]);

  useEffect(() => {
    const category = searchParams.get('category');
    const search = searchParams.get('search');
    const filter = searchParams.get('filter');
    const sort = searchParams.get('sort');

    setFilters(prev => ({
      ...prev,
      category: category || '',
      search: search || '',
      filter: filter || '',
      sort: sort || 'featured',
    }));
  }, [searchParams]);

  async function fetchCategories() {
    const { data } = await supabase.from('categories').select('*').order('display_order');
    setCategories(data || []);
  }

  async function fetchProducts() {
    setLoading(true);

    let query = supabase.from('products').select('*');

    if (filters.category) {
      const { data: categoryData } = await supabase
        .from('categories')
        .select('id')
        .eq('slug', filters.category)
        .maybeSingle();

      if (categoryData) {
        query = query.eq('category_id', categoryData.id);
      }
    }

    if (filters.search) {
      query = query.ilike('name', `%${filters.search}%`);
    }

    if (filters.color) {
      query = query.ilike('color', `%${filters.color}%`);
    }

    if (filters.fabric) {
      query = query.ilike('fabric_type', `%${filters.fabric}%`);
    }

    if (filters.rating) {
      query = query.gte('rating', parseInt(filters.rating));
    }

    if (filters.inStock) {
      query = query.gt('stock_quantity', 0);
    }

    if (filters.priceMin) {
      query = query.gte('price', parseFloat(filters.priceMin));
    }

    if (filters.priceMax) {
      query = query.lte('price', parseFloat(filters.priceMax));
    }

    if (filters.filter === 'new') {
      query = query.eq('is_new_arrival', true);
    } else if (filters.filter === 'bestseller') {
      query = query.eq('is_bestseller', true);
    } else if (filters.filter === 'featured') {
      query = query.eq('is_featured', true);
    }

    switch (filters.sort) {
      case 'newest':
        query = query.order('created_at', { ascending: false });
        break;
      case 'price_low':
        query = query.order('price', { ascending: true });
        break;
      case 'price_high':
        query = query.order('price', { ascending: false });
        break;
      case 'rating':
        query = query.order('rating', { ascending: false });
        break;
      case 'popularity':
        query = query.order('review_count', { ascending: false });
        break;
      default:
        query = query.order('created_at', { ascending: false });
    }

    const { data, error } = await query.limit(50);

    if (error) {
      console.error('Error fetching products:', error);
    } else {
      setProducts(data || []);
    }

    setLoading(false);
  }

  const clearFilters = () => {
    setSearchParams({});
    setFilters({
      category: '',
      priceMin: '',
      priceMax: '',
      color: '',
      fabric: '',
      rating: '',
      inStock: false,
      sort: 'featured',
      search: '',
      filter: '',
    });
  };

  const updateFilter = (key: string, value: string | boolean) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);

    const params = new URLSearchParams();
    if (newFilters.category) params.set('category', newFilters.category);
    if (newFilters.search) params.set('search', newFilters.search);
    if (newFilters.filter) params.set('filter', newFilters.filter);
    if (newFilters.sort) params.set('sort', newFilters.sort);

    setSearchParams(params);
  };

  const activeFilterCount = [
    filters.category,
    filters.color,
    filters.fabric,
    filters.rating,
    filters.priceMin,
    filters.priceMax,
    filters.inStock,
    filters.filter,
  ].filter(Boolean).length;

  return (
    <div className="min-h-screen bg-ivory-50 pt-20">
      {/* Header */}
      <div className="bg-gradient-to-r from-maroon-900 to-maroon-800 text-white py-12">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="section-title text-white mb-2">
            {filters.filter === 'new'
              ? 'New Arrivals'
              : filters.filter === 'bestseller'
              ? 'Best Sellers'
              : filters.filter === 'featured'
              ? 'Featured Collection'
              : filters.category
              ? categories.find(c => c.slug === filters.category)?.name || 'All Sarees'
              : 'All Sarees'}
          </h1>
          <p className="text-ivory-200 font-montserrat">
            {products.length} products found
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="lg:hidden flex items-center gap-2 px-4 py-2 bg-white rounded-lg shadow-sm"
          >
            <Filter className="w-5 h-5" />
            Filters
            {activeFilterCount > 0 && (
              <span className="bg-maroon-900 text-white text-xs px-2 py-0.5 rounded-full">
                {activeFilterCount}
              </span>
            )}
          </button>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg transition-colors ${
                  viewMode === 'grid' ? 'bg-maroon-900 text-white' : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Grid className="w-5 h-5" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg transition-colors ${
                  viewMode === 'list' ? 'bg-maroon-900 text-white' : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                <LayoutList className="w-5 h-5" />
              </button>
            </div>

            <div className="relative">
              <select
                value={filters.sort}
                onChange={(e) => updateFilter('sort', e.target.value)}
                className="appearance-none bg-white border border-gray-200 rounded-lg px-4 py-2 pr-10 cursor-pointer hover:border-maroon-900 transition-colors"
              >
                {sortOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400" />
            </div>
          </div>
        </div>

        {activeFilterCount > 0 && (
          <div className="mb-6 flex items-center gap-2 flex-wrap">
            <span className="text-sm text-gray-600">Active filters:</span>
            {filters.category && (
              <span className="bg-maroon-100 text-maroon-900 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                {categories.find(c => c.slug === filters.category)?.name}
                <button onClick={() => updateFilter('category', '')}>
                  <X className="w-4 h-4" />
                </button>
              </span>
            )}
            {colors.filter && (
              <span className="bg-maroon-100 text-maroon-900 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                {filters.filter === 'new' ? 'New Arrivals' : filters.filter === 'bestseller' ? 'Best Sellers' : 'Featured'}
                <button onClick={() => updateFilter('filter', '')}>
                  <X className="w-4 h-4" />
                </button>
              </span>
            )}
            <button onClick={clearFilters} className="text-sm text-maroon-900 hover:underline">
              Clear all
            </button>
          </div>
        )}

        <div className="flex gap-8">
          {/* Sidebar Filters */}
          <aside
            className={`fixed lg:relative inset-0 lg:inset-auto z-40 lg:z-0 lg:block w-80 lg:w-64 flex-shrink-0 bg-white lg:bg-transparent transition-transform lg:transform-none ${
              showFilters ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
            }`}
          >
            <div className="lg:sticky lg:top-24 h-[calc(100vh-6rem)] overflow-y-auto p-6 lg:p-0 lg:space-y-6">
              <div className="lg:hidden flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold">Filters</h2>
                <button onClick={() => setShowFilters(false)}>
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="filter-section">
                <h3 className="filter-title">Categories</h3>
                <div className="space-y-2">
                  {categories.map((cat) => (
                    <label key={cat.id} className="filter-option">
                      <input
                        type="radio"
                        name="category"
                        checked={filters.category === cat.slug}
                        onChange={() => updateFilter('category', cat.slug)}
                        className="w-4 h-4 text-maroon-900 focus:ring-maroon-900"
                      />
                      <span>{cat.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="filter-section">
                <h3 className="filter-title">Price Range</h3>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    placeholder="Min"
                    value={filters.priceMin}
                    onChange={(e) => updateFilter('priceMin', e.target.value)}
                    className="input-field text-sm py-2"
                  />
                  <span className="text-gray-400">to</span>
                  <input
                    type="number"
                    placeholder="Max"
                    value={filters.priceMax}
                    onChange={(e) => updateFilter('priceMax', e.target.value)}
                    className="input-field text-sm py-2"
                  />
                </div>
              </div>

              <div className="filter-section">
                <h3 className="filter-title">Color</h3>
                <div className="flex flex-wrap gap-2">
                  {colors.map((color) => (
                    <button
                      key={color}
                      onClick={() => updateFilter('color', filters.color === color ? '' : color)}
                      className={`px-3 py-1 rounded-full text-sm border transition-colors ${
                        filters.color === color
                          ? 'border-maroon-900 bg-maroon-900 text-white'
                          : 'border-gray-200 hover:border-maroon-900'
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>

              <div className="filter-section">
                <h3 className="filter-title">Fabric Type</h3>
                <div className="space-y-2">
                  {fabricTypes.map((fabric) => (
                    <label key={fabric} className="filter-option">
                      <input
                        type="radio"
                        name="fabric"
                        checked={filters.fabric === fabric}
                        onChange={() => updateFilter('fabric', filters.fabric === fabric ? '' : fabric)}
                        className="w-4 h-4 text-maroon-900 focus:ring-maroon-900"
                      />
                      <span>{fabric}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="filter-section">
                <h3 className="filter-title">Customer Rating</h3>
                <div className="space-y-2">
                  {[4, 3, 2, 1].map((rating) => (
                    <button
                      key={rating}
                      onClick={() => updateFilter('rating', filters.rating === String(rating) ? '' : String(rating))}
                      className={`flex items-center gap-2 w-full px-3 py-2 rounded-lg transition-colors ${
                        filters.rating === String(rating)
                          ? 'bg-maroon-100 text-maroon-900'
                          : 'hover:bg-gray-100'
                      }`}
                    >
                      <div className="flex">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < rating ? 'text-gold-500 fill-current' : 'text-gray-300'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-sm">& up</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="filter-section">
                <h3 className="filter-title">Availability</h3>
                <label className="filter-option cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.inStock}
                    onChange={(e) => updateFilter('inStock', e.target.checked)}
                    className="w-4 h-4 text-maroon-900 focus:ring-maroon-900 rounded"
                  />
                  <span>In Stock Only</span>
                </label>
              </div>

              <button
                onClick={clearFilters}
                className="w-full py-3 text-maroon-900 border-2 border-maroon-900 rounded-lg font-semibold hover:bg-maroon-900 hover:text-white transition-colors lg:hidden"
              >
                Clear All Filters
              </button>
            </div>
          </aside>

          {/* Products Grid */}
          <div className="flex-1">
            {loading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="bg-white rounded-2xl overflow-hidden shadow-card">
                    <div className="h-80 shimmer" />
                    <div className="p-6 space-y-3">
                      <div className="h-4 w-20 shimmer rounded" />
                      <div className="h-6 shimmer rounded" />
                      <div className="h-4 w-32 shimmer rounded" />
                    </div>
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-20">
                <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Filter className="w-12 h-12 text-gray-400" />
                </div>
                <h3 className="text-xl font-semibold text-gray-800 mb-2">No products found</h3>
                <p className="text-gray-600 mb-6">Try adjusting your filters or search terms</p>
                <button onClick={clearFilters} className="btn-primary">
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div
                className={
                  viewMode === 'grid'
                    ? 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-6'
                    : 'space-y-4'
                }
              >
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

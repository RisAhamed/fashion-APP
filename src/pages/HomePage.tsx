import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Star, ArrowRight, Quote, Play } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { ProductCard } from '../components/products/ProductCard';
import type { Database } from '../lib/supabase';

type Product = Database['public']['Tables']['products']['Row'];
type Category = Database['public']['Tables']['categories']['Row'];

const heroSlides = [
  {
    image: 'https://images.pexels.com/photos/10983764/pexels-photo-10983764.jpeg?auto=compress&cs=tinysrgb&w=1920',
    title: 'Timeless Elegance',
    subtitle: 'Royal Banarasi Silk Collection',
    cta: 'Explore Collection',
  },
  {
    image: 'https://images.pexels.com/photos/11053200/pexels-photo-11053200.jpeg?auto=compress&cs=tinysrgb&w=1920',
    title: 'Bridal Dreams',
    subtitle: 'Exquisite Bridal Sarees for Your Special Day',
    cta: 'Shop Bridal',
  },
  {
    image: 'https://images.pexels.com/photos/1122868/pexels-photo-1122868.jpeg?auto=compress&cs=tinysrgb&w=1920',
    title: 'Evening Glamour',
    subtitle: 'Designer Party Wear Collection',
    cta: 'View Collection',
  },
];

const testimonials = [
  {
    name: 'Priya Sharma',
    role: 'Fashion Blogger',
    image: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=150',
    rating: 5,
    text: 'The quality of sarees from Royal Saree Boutique is exceptional. Each piece is a masterpiece. The attention to detail and craftsmanship is truly remarkable.',
  },
  {
    name: 'Ananya Patel',
    role: 'Designer',
    image: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=150',
    rating: 5,
    text: 'I have been shopping here for years. The collection is always curated beautifully. Perfect for every occasion, from daily wear to bridal trousseau.',
  },
  {
    name: 'Meera Reddy',
    role: 'Homemaker',
    image: 'https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=150',
    rating: 5,
    text: 'Fast delivery and excellent customer service. The saree quality exceeded my expectations. Will definitely recommend to friends and family.',
  },
];

export function HomePage() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [categories, setCategories] = useState<Category[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [newArrivals, setNewArrivals] = useState<Product[]>([]);
  const [bestSellers, setBestSellers] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  async function fetchData() {
    try {
      const [categoriesRes, featuredRes, newArrivalsRes, bestSellersRes] = await Promise.all([
        supabase.from('categories').select('*').order('display_order'),
        supabase.from('products').select('*').eq('is_featured', true).limit(4),
        supabase.from('products').select('*').eq('is_new_arrival', true).limit(8),
        supabase.from('products').select('*').eq('is_bestseller', true).limit(8),
      ]);

      setCategories(categoriesRes.data || []);
      setFeaturedProducts(featuredRes.data || []);
      setNewArrivals(newArrivalsRes.data || []);
      setBestSellers(bestSellersRes.data || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-ivory-50">
      {/* Hero Section */}
      <section className="relative h-screen overflow-hidden">
        {heroSlides.map((slide, index) => (
          <div
            key={index}
            className={`absolute inset-0 transition-opacity duration-1000 ${
              currentSlide === index ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <div
              className="absolute inset-0 bg-cover bg-center transform transition-transform duration-10000 scale-110"
              style={{
                backgroundImage: `url(${slide.image})`,
                transform: currentSlide === index ? 'scale(1)' : 'scale(1.1)',
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent" />
          </div>
        ))}

        <div className="relative h-full max-w-7xl mx-auto px-4 flex items-center">
          <div className="max-w-2xl text-white">
            <p className="text-gold-400 font-montserrat text-lg mb-4 tracking-wider uppercase">
              {heroSlides[currentSlide].subtitle}
            </p>
            <h1 className="font-playfair text-5xl md:text-7xl font-bold mb-6 leading-tight">
              {heroSlides[currentSlide].title}
            </h1>
            <p className="text-xl text-gray-200 mb-8 font-montserrat leading-relaxed">
              Discover handwoven masterpieces crafted by skilled artisans.
              Each saree tells a story of tradition, elegance, and timeless beauty.
            </p>
            <div className="flex gap-4">
              <Link to="/products" className="btn-primary">
                {heroSlides[currentSlide].cta}
              </Link>
              <Link to="/products?category=silk-sarees" className="btn-outline bg-transparent border-white text-white hover:bg-white hover:text-maroon-900">
                Explore Collection
              </Link>
            </div>
          </div>
        </div>

        {/* Slider Controls */}
        <button
          onClick={() => setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)}
          className="absolute left-8 top-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-white/20 backdrop-blur-sm text-white flex items-center justify-center hover:bg-white/30 transition-all"
        >
          <ChevronLeft className="w-7 h-7" />
        </button>
        <button
          onClick={() => setCurrentSlide((prev) => (prev + 1) % heroSlides.length)}
          className="absolute right-8 top-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-white/20 backdrop-blur-sm text-white flex items-center justify-center hover:bg-white/30 transition-all"
        >
          <ChevronRight className="w-7 h-7" />
        </button>

        {/* Slider Dots */}
        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex gap-3">
          {heroSlides.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`swipe-dot ${currentSlide === index ? 'swipe-dot-active' : ''}`}
            />
          ))}
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-20 md:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="section-title mb-4">Shop by Category</h2>
            <p className="section-subtitle">
              Explore our curated collections of exquisite handwoven sarees
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {categories.map((category, index) => (
              <Link
                key={category.id}
                to={`/products?category=${category.slug}`}
                className="category-card h-64 md:h-80 animate-fade-in"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <img
                  src={category.image_url || 'https://images.pexels.com/photos/10983764/pexels-photo-10983764.jpeg?auto=compress&cs=tinysrgb&w=800'}
                  alt={category.name}
                  className="w-full h-full object-cover"
                />
                <div className="category-card-overlay" />
                <div className="category-card-title flex items-center justify-center text-center">
                  <span>{category.name}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Collection */}
      <section className="py-20 bg-gradient-to-b from-ivory-50 to-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="section-title">Featured Collection</h2>
              <p className="text-gray-600 mt-2 font-montserrat">
                Hand-picked masterpieces for the discerning connoisseur
              </p>
            </div>
            <Link
              to="/products?filter=featured"
              className="flex items-center gap-2 text-maroon-900 font-semibold hover:gap-3 transition-all"
            >
              View All <ArrowRight className="w-5 h-5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Promotional Banner */}
      <section className="py-20 relative overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: 'url(https://images.pexels.com/photos/11053200/pexels-photo-11053200.jpeg?auto=compress&cs=tinysrgb&w=1920)',
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-maroon-900/90 via-maroon-900/70 to-transparent" />

        <div className="relative max-w-7xl mx-auto px-4 py-20">
          <div className="max-w-xl text-white">
            <span className="inline-block bg-gold-500 text-maroon-900 px-4 py-1 rounded-full text-sm font-bold mb-6">
              Limited Time Offer
            </span>
            <h2 className="font-playfair text-5xl md:text-6xl font-bold mb-6">
              Bridal Collection
              <br />
              <span className="text-gold-400">Up to 30% Off</span>
            </h2>
            <p className="text-xl text-gray-200 mb-8 font-montserrat leading-relaxed">
              Make your special day unforgettable with our exquisite bridal saree collection.
              Crafted with love and adorned with intricate details.
            </p>
            <Link to="/products?category=bridal-sarees" className="btn-secondary">
              Shop Bridal Collection
            </Link>
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="section-title">New Arrivals</h2>
              <p className="text-gray-600 mt-2 font-montserrat">
                Fresh additions to our collection
              </p>
            </div>
            <Link
              to="/products?filter=new"
              className="flex items-center gap-2 text-maroon-900 font-semibold hover:gap-3 transition-all"
            >
              View All <ArrowRight className="w-5 h-5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {newArrivals.slice(0, 8).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Best Sellers */}
      <section className="py-20 bg-gradient-to-b from-ivory-50 to-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="section-title">Best Sellers</h2>
              <p className="text-gray-600 mt-2 font-montserrat">
                Our most loved sarees by customers
              </p>
            </div>
            <Link
              to="/products?filter=bestseller"
              className="flex items-center gap-2 text-maroon-900 font-semibold hover:gap-3 transition-all"
            >
              View All <ArrowRight className="w-5 h-5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {bestSellers.slice(0, 8).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              {
                icon: '🚚',
                title: 'Free Shipping',
                description: 'On orders above ₹2000',
              },
              {
                icon: '💯',
                title: 'Authentic Products',
                description: '100% genuine handwoven',
              },
              {
                icon: '↩️',
                title: 'Easy Returns',
                description: '7 days return policy',
              },
              {
                icon: '🔒',
                title: 'Secure Payment',
                description: '100% secure checkout',
              },
            ].map((feature, index) => (
              <div
                key={index}
                className="text-center p-6 rounded-2xl hover:bg-ivory-50 transition-colors"
              >
                <div className="text-5xl mb-4">{feature.icon}</div>
                <h3 className="font-semibold text-gray-800 mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-gradient-to-b from-ivory-50 to-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="section-title mb-4">Customer Reviews</h2>
            <p className="section-subtitle">
              What our customers say about us
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div
                key={index}
                className="bg-white rounded-2xl p-8 shadow-card hover:shadow-luxury transition-shadow"
              >
                <Quote className="w-10 h-10 text-gold-500/30 mb-4" />
                <p className="text-gray-700 mb-6 font-montserrat leading-relaxed">
                  {testimonial.text}
                </p>
                <div className="flex items-center gap-4">
                  <img
                    src={testimonial.image}
                    alt={testimonial.name}
                    className="w-14 h-14 rounded-full object-cover"
                  />
                  <div>
                    <h4 className="font-semibold text-gray-800">{testimonial.name}</h4>
                    <p className="text-sm text-gray-500">{testimonial.role}</p>
                    <div className="flex items-center gap-1 mt-1">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 text-gold-500 fill-current" />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Instagram Gallery */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="section-title mb-4">Follow Us on Instagram</h2>
            <p className="text-gray-600 font-montserrat">
              @royalsaree • Tag us in your photos for a chance to be featured
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {[
              'https://images.pexels.com/photos/10983764/pexels-photo-10983764.jpeg?auto=compress&cs=tinysrgb&w=400',
              'https://images.pexels.com/photos/11053200/pexels-photo-11053200.jpeg?auto=compress&cs=tinysrgb&w=400',
              'https://images.pexels.com/photos/1122868/pexels-photo-1122868.jpeg?auto=compress&cs=tinysrgb&w=400',
              'https://images.pexels.com/photos/1021693/pexels-photo-1021693.jpeg?auto=compress&cs=tinysrgb&w=400',
              'https://images.pexels.com/photos/3756158/pexels-photo-3756158.jpeg?auto=compress&cs=tinysrgb&w=400',
              'https://images.pexels.com/photos/7055195/pexels-photo-7055195.jpeg?auto=compress&cs=tinysrgb&w=400',
            ].map((image, index) => (
              <a
                key={index}
                href="#"
                className="aspect-square overflow-hidden rounded-lg group"
              >
                <img
                  src={image}
                  alt={`Instagram ${index + 1}`}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

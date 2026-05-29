import React, { useState } from 'react';
import { User, Mail, Phone, Camera, Save, Loader } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../components/ui/Toast';

export function ProfilePage() {
  const { profile, updateProfile } = useAuth();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [editMode, setEditMode] = useState(false);

  const [formData, setFormData] = useState({
    full_name: profile?.full_name || '',
    email: profile?.email || '',
    phone: profile?.phone || '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await updateProfile({
        full_name: formData.full_name,
        phone: formData.phone,
      });

      if (error) throw error;

      showToast('Profile updated successfully!', 'success');
      setEditMode(false);
    } catch (error) {
      showToast('Failed to update profile', 'error');
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-ivory-50 pt-20">
      <div className="max-w-3xl mx-auto px-4 py-12">
        <h1 className="section-title mb-8">My Profile</h1>

        <div className="bg-white rounded-2xl shadow-card overflow-hidden">
          {/* Profile Header */}
          <div className="bg-gradient-to-r from-maroon-900 to-maroon-800 px-8 py-12 text-white">
            <div className="flex items-center gap-6">
              <div className="relative">
                <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center text-4xl font-playfair font-bold">
                  {profile?.full_name?.[0]?.toUpperCase() || 'U'}
                </div>
                <button className="absolute bottom-0 right-0 w-8 h-8 bg-gold-500 rounded-full flex items-center justify-center hover:bg-gold-600 transition-colors">
                  <Camera className="w-4 h-4 text-white" />
                </button>
              </div>
              <div>
                <h2 className="text-3xl font-playfair font-bold">
                  {profile?.full_name || 'User'}
                </h2>
                <p className="text-gold-200 mt-1">{profile?.email}</p>
                <p className="text-sm text-white/70 mt-1">
                  Member since {new Date(profile?.created_at || '').toLocaleDateString('en-IN', {
                    month: 'long',
                    year: 'numeric',
                  })}
                </p>
              </div>
            </div>
          </div>

          {/* Profile Form */}
          <form onSubmit={handleSubmit} className="p-8">
            <div className="flex justify-end mb-8">
              {!editMode ? (
                <button
                  type="button"
                  onClick={() => setEditMode(true)}
                  className="btn-outline"
                >
                  Edit Profile
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary flex items-center gap-2"
                >
                  {loading ? (
                    <>
                      <Loader className="w-4 h-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      Save Changes
                    </>
                  )}
                </button>
              )}
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    value={formData.full_name}
                    onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                    disabled={!editMode}
                    className="input-field pl-12 disabled:bg-gray-50 disabled:text-gray-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="email"
                    value={formData.email}
                    disabled
                    className="input-field pl-12 bg-gray-50 text-gray-600"
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    disabled={!editMode}
                    className="input-field pl-12 disabled:bg-gray-50 disabled:text-gray-600"
                    placeholder="Enter phone number"
                  />
                </div>
              </div>
            </div>

            {editMode && (
              <div className="flex gap-4 mt-8 pt-8 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => {
                    setEditMode(false);
                    setFormData({
                      full_name: profile?.full_name || '',
                      email: profile?.email || '',
                      phone: profile?.phone || '',
                    });
                  }}
                  className="btn-outline flex-1"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary flex-1"
                >
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            )}
          </form>
        </div>

        {/* Quick Links */}
        <div className="grid md:grid-cols-3 gap-6 mt-8">
          <a href="/orders" className="bg-white rounded-xl p-6 shadow-card hover:shadow-luxury transition-shadow">
            <div className="w-12 h-12 bg-maroon-100 rounded-full flex items-center justify-center mb-4">
              <Package className="w-6 h-6 text-maroon-900" />
            </div>
            <h3 className="font-semibold text-gray-800 mb-1">My Orders</h3>
            <p className="text-sm text-gray-500">Track your orders</p>
          </a>

          <a href="/wishlist" className="bg-white rounded-xl p-6 shadow-card hover:shadow-luxury transition-shadow">
            <div className="w-12 h-12 bg-maroon-100 rounded-full flex items-center justify-center mb-4">
              <Heart className="w-6 h-6 text-maroon-900" />
            </div>
            <h3 className="font-semibold text-gray-800 mb-1">Wishlist</h3>
            <p className="text-sm text-gray-500">View saved items</p>
          </a>

          <a href="/addresses" className="bg-white rounded-xl p-6 shadow-card hover:shadow-luxury transition-shadow">
            <div className="w-12 h-12 bg-maroon-100 rounded-full flex items-center justify-center mb-4">
              <MapPin className="w-6 h-6 text-maroon-900" />
            </div>
            <h3 className="font-semibold text-gray-800 mb-1">Addresses</h3>
            <p className="text-sm text-gray-500">Manage addresses</p>
          </a>
        </div>
      </div>
    </div>
  );
}

function Package({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
    </svg>
  );
}

function Heart({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
    </svg>
  );
}

function MapPin({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );
}

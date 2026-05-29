import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';
import type { Database } from '../lib/supabase';

type Product = Database['public']['Tables']['products']['Row'];
type WishlistItem = Database['public']['Tables']['wishlist_items']['Row'];

interface WishlistItemWithProduct extends WishlistItem {
  products: Product;
}

interface WishlistContextType {
  items: WishlistItemWithProduct[];
  loading: boolean;
  itemCount: number;
  addItem: (productId: string) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  isInWishlist: (productId: string) => boolean;
  moveToCart: (productId: string) => Promise<void>;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [items, setItems] = useState<WishlistItemWithProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchWishlist();
    } else {
      setItems([]);
      setLoading(false);
    }
  }, [user]);

  async function fetchWishlist() {
    if (!user) return;

    setLoading(true);
    const { data, error } = await supabase
      .from('wishlist_items')
      .select('*, products(*)')
      .eq('user_id', user.id);

    if (error) {
      console.error('Error fetching wishlist:', error);
    } else {
      setItems((data as WishlistItemWithProduct[]) || []);
    }
    setLoading(false);
  }

  async function addItem(productId: string) {
    if (!user) throw new Error('Please login to add items to wishlist');

    const { error } = await supabase.from('wishlist_items').insert({
      user_id: user.id,
      product_id: productId,
    });

    if (error) throw error;
    await fetchWishlist();
  }

  async function removeItem(productId: string) {
    if (!user) return;

    const { error } = await supabase
      .from('wishlist_items')
      .delete()
      .eq('user_id', user.id)
      .eq('product_id', productId);

    if (error) throw error;
    await fetchWishlist();
  }

  async function moveToCart(productId: string) {
    if (!user) return;

    await removeItem(productId);
  }

  function isInWishlist(productId: string): boolean {
    return items.some((item) => item.product_id === productId);
  }

  const itemCount = items.length;

  return (
    <WishlistContext.Provider
      value={{
        items,
        loading,
        itemCount,
        addItem,
        removeItem,
        isInWishlist,
        moveToCart,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (context === undefined) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
}

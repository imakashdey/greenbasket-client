'use client';

import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';
import api from '@/lib/api';
import { ICartItem } from '@/types';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

interface CartContextType {
  items: ICartItem[];
  totalQuantity: number;
  totalPrice: number;
  loading: boolean;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  fetchCart: () => Promise<void>;
  addToCart: (productId: string, quantity?: number) => Promise<void>;
  updateQuantity: (productId: string, quantity: number) => Promise<void>;
  removeFromCart: (productId: string) => Promise<void>;
  clearCart: () => Promise<void>;
}

interface ApiError {
  response?: {
    data?: {
      message?: string;
    };
  };
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [items, setItems] = useState<ICartItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const fetchCart = useCallback(async () => {
    if (!user) {
      setItems([]);
      return;
    }
    try {
      setLoading(true);
      const res = await api.get('/cart');
      setItems(res.data.data?.items || []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchCart();
    }, 0);

    return () => clearTimeout(timer);
  }, [fetchCart]);

  const addToCart = async (productId: string, quantity = 1) => {
    if (!user) {
      toast.error('Please login first to add items to cart');
      return;
    }
    try {
      await api.post('/cart/add', { productId, quantity });
      await fetchCart();
      setDrawerOpen(true);
      toast.success('Added to basket!');
    } catch (error: unknown) {
      const message = (error as ApiError).response?.data?.message;
      toast.error(message || 'Failed to add to cart');
    }
  };

  const updateQuantity = async (productId: string, quantity: number) => {
    if (quantity < 1) return;
    try {
      await api.patch(`/cart/${productId}`, { quantity });
      await fetchCart();
    } catch (error: unknown) {
      const message = (error as ApiError).response?.data?.message;
      toast.error(message || 'Failed to update quantity');
    }
  };

  const removeFromCart = async (productId: string) => {
    try {
      await api.delete(`/cart/${productId}`);
      await fetchCart();
      toast.success('Item removed');
    } catch (error: unknown) {
      const message = (error as ApiError).response?.data?.message;
      toast.error(message || 'Failed to remove item');
    }
  };

  const clearCart = async () => {
    try {
      await api.delete('/cart/clear');
      setItems([]);
    } catch {
      setItems([]);
    }
  };

  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        totalQuantity,
        totalPrice,
        loading,
        drawerOpen,
        setDrawerOpen,
        fetchCart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}

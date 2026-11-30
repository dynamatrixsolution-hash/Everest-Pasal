// ==============================================================================
// EVEREST PASAL - CUSTOMER CART CONTEXT
// Database-backed reactive shopping cart state
// ==============================================================================

import React, { createContext, useContext, useState, useEffect } from 'react';
import { ApiClient } from '../api/client.js';
import { useAuth } from './AuthContext.js';

export interface CartItem {
  id: string;
  offerId: string;
  quantity: number;
  unitPrice: number | string;
  offer: {
    id: string;
    title: string;
    sku: string;
    price: number | string;
    stockQuantity: number;
    product: {
      id: string;
      name: string;
      brand?: string;
      media?: Array<{ url: string; altText?: string }>;
    };
    organization: {
      id: string;
      legalName: string;
      tradeName?: string;
    };
    inventoryPositions?: Array<{
      quantityAvailable: number;
    }>;
  };
}

export interface CartState {
  id?: string;
  items: CartItem[];
  subtotal: number;
  totalItems: number;
  currency: string;
}

export interface AddToCartMeta {
  title?: string;
  price?: number;
  imageUrl?: string;
  seller?: string;
  sku?: string;
}

interface CartContextType {
  cart: CartState | null;
  isLoading: boolean;
  addToCart: (offerId: string, quantity?: number, meta?: AddToCartMeta) => Promise<void>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  refreshCart: () => Promise<void>;
}

const GUEST_CART_STORAGE_KEY = 'ep_guest_cart';
const CartContext = createContext<CartContextType | undefined>(undefined);

function normalizeCart(raw: any): CartState {
  const items: CartItem[] = Array.isArray(raw?.items) ? raw.items : [];
  const totalItems =
    typeof raw?.totalItems === 'number'
      ? raw.totalItems
      : typeof raw?.itemCount === 'number'
      ? raw.itemCount
      : items.reduce((sum, it) => sum + (Number(it.quantity) || 1), 0);
  const subtotal =
    typeof raw?.subtotal === 'number'
      ? raw.subtotal
      : items.reduce((sum, it) => sum + (Number(it.unitPrice) || 0) * (Number(it.quantity) || 1), 0);

  return {
    id: raw?.id,
    items,
    subtotal,
    totalItems,
    currency: raw?.currency || 'NPR',
  };
}

function loadGuestCart(): CartState {
  try {
    const raw = localStorage.getItem(GUEST_CART_STORAGE_KEY);
    if (!raw) return { items: [], subtotal: 0, totalItems: 0, currency: 'NPR' };
    return normalizeCart(JSON.parse(raw));
  } catch {
    return { items: [], subtotal: 0, totalItems: 0, currency: 'NPR' };
  }
}

function saveGuestCart(state: CartState) {
  try {
    localStorage.setItem(GUEST_CART_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota failures
  }
}

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [cart, setCart] = useState<CartState | null>(() => loadGuestCart());
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const refreshCart = async () => {
    if (!isAuthenticated) {
      setCart(loadGuestCart());
      return;
    }

    try {
      setIsLoading(true);
      // Merge any guest cart items saved before sign-in
      const guest = loadGuestCart();
      if (guest.items.length > 0) {
        localStorage.removeItem(GUEST_CART_STORAGE_KEY);
        for (const gItem of guest.items) {
          try {
            await ApiClient.post('/api/v1/cart/items', {
              offerId: gItem.offerId,
              quantity: gItem.quantity,
            });
          } catch {
            // Skip invalid/stale guest item cleanly
          }
        }
      }

      const res = await ApiClient.get<{ cart: CartState }>('/api/v1/cart');
      setCart(normalizeCart(res?.cart || res));
    } catch (err: any) {
      console.error('Failed to load cart:', err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshCart();
  }, [isAuthenticated]);

  const addToCart = async (offerId: string, quantity: number = 1, meta?: AddToCartMeta) => {
    const qty = Math.max(1, Number(quantity) || 1);
    if (!isAuthenticated) {
      const current = loadGuestCart();
      const idx = current.items.findIndex((it) => it.offerId === offerId || it.id === offerId);
      const nextItems = [...current.items];
      if (idx >= 0) {
        nextItems[idx] = {
          ...nextItems[idx],
          quantity: (Number(nextItems[idx].quantity) || 1) + qty,
        };
      } else {
        const unitPrice = Number(meta?.price || 0);
        nextItems.push({
          id: `guest-${offerId}`,
          offerId,
          quantity: qty,
          unitPrice,
          offer: {
            id: offerId,
            title: meta?.title || 'Everest Pasal Item',
            sku: meta?.sku || offerId,
            price: unitPrice,
            stockQuantity: 50,
            product: {
              id: offerId,
              name: meta?.title || 'Everest Pasal Item',
              brand: meta?.seller,
              media: meta?.imageUrl ? [{ url: meta.imageUrl }] : [],
            },
            organization: {
              id: 'everest-direct',
              legalName: meta?.seller || 'Everest Direct',
              tradeName: meta?.seller || 'Everest Direct',
            },
          },
        });
      }
      const nextCart = normalizeCart({ ...current, items: nextItems });
      saveGuestCart(nextCart);
      setCart(nextCart);
      return;
    }

    try {
      setIsLoading(true);
      const res = await ApiClient.post<{ status?: string; cart: CartState }>('/api/v1/cart/items', {
        offerId,
        quantity: qty,
      });
      setCart(normalizeCart(res?.cart || res));
    } catch (err: any) {
      console.error('Could not add to cart:', err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const updateQuantity = async (itemId: string, quantity: number) => {
    if (!isAuthenticated) {
      const current = loadGuestCart();
      const nextItems =
        quantity <= 0
          ? current.items.filter((it) => it.id !== itemId)
          : current.items.map((it) => (it.id === itemId ? { ...it, quantity } : it));
      const nextCart = normalizeCart({ ...current, items: nextItems });
      saveGuestCart(nextCart);
      setCart(nextCart);
      return;
    }

    try {
      setIsLoading(true);
      const res = await ApiClient.patch<{ status?: string; cart: CartState }>(`/api/v1/cart/items/${itemId}`, {
        quantity,
      });
      setCart(normalizeCart(res?.cart || res));
    } catch (err: any) {
      console.error('Could not update quantity:', err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const removeItem = async (itemId: string) => {
    if (!isAuthenticated) {
      const current = loadGuestCart();
      const nextCart = normalizeCart({
        ...current,
        items: current.items.filter((it) => it.id !== itemId),
      });
      saveGuestCart(nextCart);
      setCart(nextCart);
      return;
    }

    try {
      setIsLoading(true);
      const res = await ApiClient.delete<{ status?: string; cart: CartState }>(`/api/v1/cart/items/${itemId}`);
      setCart(normalizeCart(res?.cart || res));
    } catch (err: any) {
      console.error('Could not remove item:', err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const clearCart = async () => {
    if (!isAuthenticated) {
      const empty = { items: [], subtotal: 0, totalItems: 0, currency: 'NPR' };
      localStorage.removeItem(GUEST_CART_STORAGE_KEY);
      setCart(empty);
      return;
    }

    try {
      setIsLoading(true);
      await ApiClient.delete('/api/v1/cart');
      setCart({ items: [], subtotal: 0, totalItems: 0, currency: 'NPR' });
    } catch (err: any) {
      console.error('Could not clear cart:', err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        isLoading,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
        refreshCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

const defaultCartContext: CartContextType = {
  cart: null,
  isLoading: false,
  addToCart: async () => {},
  updateQuantity: async () => {},
  removeItem: async () => {},
  clearCart: async () => {},
  refreshCart: async () => {},
};

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    return defaultCartContext;
  }
  return context;
}

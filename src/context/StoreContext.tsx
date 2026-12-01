import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { WATCHES, type WatchProduct } from '../data/watches';
import { calculateCartTotals, type CartItem, type CartTotals } from '../utils/catalog';

export interface ToastMessage {
  id: string;
  message: string;
  tone: 'success' | 'info' | 'error';
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  paymentMethod: 'Card' | 'UPI' | 'Cash on Delivery';
  items: Array<{
    watchId: string;
    variantId: string;
    name: string;
    variantName: string;
    unitPrice: number;
    quantity: number;
    image: string;
  }>;
  totals: CartTotals;
}

interface StoreContextValue {
  cart: CartItem[];
  wishlist: string[];
  orders: OrderRecord[];
  totals: CartTotals;
  isCartOpen: boolean;
  isSearchOpen: boolean;
  quickViewWatch: WatchProduct | null;
  toasts: ToastMessage[];
  setCartOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  openQuickView: (watch: WatchProduct | null) => void;
  addToCart: (watchId: string, variantId?: string, quantity?: number, openDrawer?: boolean) => void;
  updateCartQuantity: (watchId: string, variantId: string, quantity: number) => void;
  removeFromCart: (watchId: string, variantId: string) => void;
  clearCart: () => void;
  toggleWishlist: (watchId: string) => void;
  isInWishlist: (watchId: string) => boolean;
  placeOrder: (order: Omit<OrderRecord, 'id' | 'createdAt'>) => OrderRecord;
  showToast: (message: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;
}

const CART_STORAGE_KEY = 'horology_cart_v1';
const WISHLIST_STORAGE_KEY = 'horology_wishlist_v1';
const ORDERS_STORAGE_KEY = 'horology_orders_v1';

const StoreContext = createContext<StoreContextValue | null>(null);

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>(() => readStorage<CartItem[]>(CART_STORAGE_KEY, []));
  const [wishlist, setWishlist] = useState<string[]>(() =>
    readStorage<string[]>(WISHLIST_STORAGE_KEY, [])
  );
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    readStorage<OrderRecord[]>(ORDERS_STORAGE_KEY, [])
  );
  const [isCartOpen, setCartOpen] = useState(false);
  const [isSearchOpen, setSearchOpen] = useState(false);
  const [quickViewWatch, setQuickViewWatch] = useState<WatchProduct | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // Ignore storage quota errors
    }
  }, [wishlist]);

  useEffect(() => {
    try {
      window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors
    }
  }, [orders]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, tone: ToastMessage['tone'] = 'info') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 3600);
    },
    [dismissToast]
  );

  const addToCart = useCallback(
    (watchId: string, variantId?: string, quantity = 1, openDrawer = true) => {
      const watch = WATCHES.find((w) => w.id === watchId);
      if (!watch) return;
      const targetVariant = variantId || watch.variants[0].id;
      setCart((prev) => {
        const existing = prev.find(
          (item) => item.watchId === watchId && item.variantId === targetVariant
        );
        if (existing) {
          return prev.map((item) =>
            item.watchId === watchId && item.variantId === targetVariant
              ? { ...item, quantity: item.quantity + quantity }
              : item
          );
        }
        return [...prev, { watchId, variantId: targetVariant, quantity }];
      });
      showToast(`${watch.name} added to your shopping bag.`, 'success');
      if (openDrawer) {
        setCartOpen(true);
      }
    },
    [showToast]
  );

  const updateCartQuantity = useCallback((watchId: string, variantId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) =>
        prev.filter((item) => !(item.watchId === watchId && item.variantId === variantId))
      );
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.watchId === watchId && item.variantId === variantId
          ? { ...item, quantity }
          : item
      )
    );
  }, []);

  const removeFromCart = useCallback(
    (watchId: string, variantId: string) => {
      const watch = WATCHES.find((w) => w.id === watchId);
      setCart((prev) =>
        prev.filter((item) => !(item.watchId === watchId && item.variantId === variantId))
      );
      if (watch) {
        showToast(`${watch.name} removed from bag.`, 'info');
      }
    },
    [showToast]
  );

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback(
    (watchId: string) => {
      const watch = WATCHES.find((w) => w.id === watchId);
      setWishlist((prev) => {
        const exists = prev.includes(watchId);
        if (exists) {
          if (watch) showToast(`${watch.name} removed from wishlist.`, 'info');
          return prev.filter((id) => id !== watchId);
        }
        if (watch) showToast(`${watch.name} saved to wishlist.`, 'success');
        return [...prev, watchId];
      });
    },
    [showToast]
  );

  const isInWishlist = useCallback(
    (watchId: string) => wishlist.includes(watchId),
    [wishlist]
  );

  const placeOrder = useCallback(
    (orderInput: Omit<OrderRecord, 'id' | 'createdAt'>): OrderRecord => {
      const record: OrderRecord = {
        ...orderInput,
        id: `HR-${Math.floor(100000 + Math.random() * 900000)}`,
        createdAt: new Date().toISOString(),
      };
      setOrders((prev) => [record, ...prev]);
      setCart([]);
      showToast(`Order ${record.id} confirmed.`, 'success');
      return record;
    },
    [showToast]
  );

  const totals = useMemo(() => calculateCartTotals(cart, WATCHES), [cart]);

  const value = useMemo<StoreContextValue>(
    () => ({
      cart,
      wishlist,
      orders,
      totals,
      isCartOpen,
      isSearchOpen,
      quickViewWatch,
      toasts,
      setCartOpen,
      setSearchOpen,
      openQuickView: setQuickViewWatch,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      toggleWishlist,
      isInWishlist,
      placeOrder,
      showToast,
      dismissToast,
    }),
    [
      cart,
      wishlist,
      orders,
      totals,
      isCartOpen,
      isSearchOpen,
      quickViewWatch,
      toasts,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      toggleWishlist,
      isInWishlist,
      placeOrder,
      showToast,
      dismissToast,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}

"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { SAMPLE_PRODUCTS, SampleProduct } from "./sampleProducts";

export interface CartItemKey {
  productId: string;
  size?: string;
  color?: string;
}

export interface CartItem extends CartItemKey {
  quantity: number;
  product?: SampleProduct;
}

interface CartContextType {
  items: CartItem[];
  catalogProducts: SampleProduct[];
  refreshCatalog: () => Promise<void>;
  itemCount: number;
  subtotal: number;
  deliveryFee: number;
  freeDeliveryThreshold: number;
  deliveryArea: "inside_dhaka" | "outside_dhaka";
  setDeliveryArea: (area: "inside_dhaka" | "outside_dhaka") => void;
  appliedCoupon: string | null;
  discountAmount: number;
  total: number;
  isCartDrawerOpen: boolean;
  setIsCartDrawerOpen: (open: boolean) => void;
  addItem: (item: CartItemKey, quantity?: number) => void;
  removeItem: (item: CartItemKey) => void;
  updateQuantity: (item: CartItemKey, quantity: number) => void;
  clearCart: () => void;
  applyCoupon: (code: string) => { success: boolean; message: string };
  removeCoupon: () => void;
  // Wishlist
  wishlistIds: string[];
  toggleWishlist: (productId: string) => boolean;
  isInWishlist: (productId: string) => boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = "bellemi_cart_v1";
const WISHLIST_STORAGE_KEY = "bellemi_wishlist_v1";
const FREE_DELIVERY_THRESHOLD = 3000;

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [catalogProducts, setCatalogProducts] = useState<SampleProduct[]>(SAMPLE_PRODUCTS);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [deliveryArea, setDeliveryArea] = useState<"inside_dhaka" | "outside_dhaka">("inside_dhaka");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  const refreshCatalog = useCallback(async () => {
    try {
      const res = await fetch("/api/products");
      const data = await res.json();
      if (data.products && Array.isArray(data.products)) {
        setCatalogProducts(data.products);
      }
    } catch {
      // fallback to initial SAMPLE_PRODUCTS
    }
  }, []);

  // Load from local storage and sync live catalog on mount
  useEffect(() => {
    try {
      const storedCart = localStorage.getItem(CART_STORAGE_KEY);
      if (storedCart) {
        setItems(JSON.parse(storedCart));
      }
      const storedWishlist = localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (storedWishlist) {
        setWishlistIds(JSON.parse(storedWishlist));
      }
    } catch {
      // ignore storage errors
    }
    setMounted(true);
    refreshCatalog();
  }, [refreshCatalog]);

  // Save to local storage on changes
  useEffect(() => {
    if (!mounted) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items, mounted]);

  useEffect(() => {
    if (!mounted) return;
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {
      // ignore
    }
  }, [wishlistIds, mounted]);

  // Enrich cart items with authoritative product data from live catalog
  const enrichedItems = items.map((item) => {
    const prod = catalogProducts.find((p) => p.id === item.productId);
    return {
      ...item,
      product: prod,
    };
  });

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const subtotal = enrichedItems.reduce((sum, item) => {
    if (!item.product) return sum;
    const price = item.product.discountPrice || item.product.price;
    return sum + price * item.quantity;
  }, 0);

  const isFreeDelivery = subtotal >= FREE_DELIVERY_THRESHOLD;
  const deliveryFee = isFreeDelivery
    ? 0
    : deliveryArea === "inside_dhaka"
    ? 70
    : 130;

  // Calculate discount based on valid coupons
  let discountAmount = 0;
  if (appliedCoupon === "BELLEMI10") {
    discountAmount = Math.round(subtotal * 0.1);
  } else if (appliedCoupon === "WELCOME500" && subtotal >= 4000) {
    discountAmount = 500;
  } else if (appliedCoupon === "LEATHERLUXE" && subtotal >= 6000) {
    discountAmount = Math.min(Math.round(subtotal * 0.15), 2000);
  }

  const total = Math.max(0, subtotal - discountAmount + deliveryFee);

  const addItem = useCallback((itemKey: CartItemKey, quantity = 1) => {
    setItems((prev) => {
      const idx = prev.findIndex(
        (i) =>
          i.productId === itemKey.productId &&
          i.size === itemKey.size &&
          i.color === itemKey.color
      );
      if (idx > -1) {
        const next = [...prev];
        next[idx] = {
          ...next[idx],
          quantity: next[idx].quantity + quantity,
        };
        return next;
      }
      return [...prev, { ...itemKey, quantity }];
    });
    setIsCartDrawerOpen(true);
  }, []);

  const removeItem = useCallback((itemKey: CartItemKey) => {
    setItems((prev) =>
      prev.filter(
        (i) =>
          !(
            i.productId === itemKey.productId &&
            i.size === itemKey.size &&
            i.color === itemKey.color
          )
      )
    );
  }, []);

  const updateQuantity = useCallback((itemKey: CartItemKey, quantity: number) => {
    if (quantity <= 0) {
      removeItem(itemKey);
      return;
    }
    setItems((prev) =>
      prev.map((i) => {
        if (
          i.productId === itemKey.productId &&
          i.size === itemKey.size &&
          i.color === itemKey.color
        ) {
          return { ...i, quantity };
        }
        return i;
      })
    );
  }, [removeItem]);

  const clearCart = useCallback(() => {
    setItems([]);
    setAppliedCoupon(null);
  }, []);

  const applyCoupon = useCallback((code: string) => {
    const trimmed = code.trim().toUpperCase();
    if (trimmed === "BELLEMI10") {
      setAppliedCoupon("BELLEMI10");
      return { success: true, message: "10% privilege discount applied to your order!" };
    }
    if (trimmed === "WELCOME500") {
      if (subtotal < 4000) {
        return { success: false, message: "WELCOME500 requires a minimum order of ৳4,000." };
      }
      setAppliedCoupon("WELCOME500");
      return { success: true, message: "৳500 voucher discount applied!" };
    }
    if (trimmed === "LEATHERLUXE") {
      if (subtotal < 6000) {
        return { success: false, message: "LEATHERLUXE requires a minimum order of ৳6,000." };
      }
      setAppliedCoupon("LEATHERLUXE");
      return { success: true, message: "15% Leather Luxe privilege applied!" };
    }
    return { success: false, message: "Invalid or expired promotional code." };
  }, [subtotal]);

  const removeCoupon = useCallback(() => {
    setAppliedCoupon(null);
  }, []);

  const toggleWishlist = useCallback((productId: string): boolean => {
    let nextState = false;
    setWishlistIds((prev) => {
      if (prev.includes(productId)) {
        nextState = false;
        return prev.filter((id) => id !== productId);
      } else {
        nextState = true;
        return [...prev, productId];
      }
    });
    return nextState;
  }, []);

  const isInWishlist = useCallback(
    (productId: string) => wishlistIds.includes(productId),
    [wishlistIds]
  );

  return (
    <CartContext.Provider
      value={{
        items: enrichedItems,
        catalogProducts,
        refreshCatalog,
        itemCount,
        subtotal,
        deliveryFee,
        freeDeliveryThreshold: FREE_DELIVERY_THRESHOLD,
        deliveryArea,
        setDeliveryArea,
        appliedCoupon,
        discountAmount,
        total,
        isCartDrawerOpen,
        setIsCartDrawerOpen,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        applyCoupon,
        removeCoupon,
        wishlistIds,
        toggleWishlist,
        isInWishlist,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
};

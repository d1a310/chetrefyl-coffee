import { createContext, useContext, useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "chetrefyl_cart_v1";

const CartContext = createContext(null);

function loadInitialCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(loadInitialCart);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors in restricted browsing modes.
    }
  }, [items]);

  const addProduct = (product, quantity = 1) => {
    setItems((prev) => {
      const existing = prev.find(
        (entry) => entry.type === "product" && entry.productId === product.id
      );
      if (existing) {
        return prev.map((entry) =>
          entry.id === existing.id
            ? { ...entry, quantity: entry.quantity + quantity }
            : entry
        );
      }
      return [
        ...prev,
        {
          id: `prod-${product.id}`,
          type: "product",
          productId: product.id,
          name: product.name,
          categoryLabel: product.categoryLabel,
          unit: product.unit,
          unitPrice: product.price,
          image: product.image,
          quantity,
        },
      ];
    });
  };

  const addCustomBlend = (blend) => {
    setItems((prev) => [
      ...prev,
      {
        id: blend.id,
        type: "blend",
        name: blend.name,
        mode: blend.mode,
        grind: blend.grind,
        grindLabel: blend.grindLabel,
        totalGrams: blend.totalGrams,
        unitPrice: blend.totalPrice,
        recipe: blend.products,
        image: "/media/chetrefyl-pack.jpg",
        quantity: 1,
      },
    ]);
    setIsOpen(true);
  };

  const updateQuantity = (id, delta) => {
    setItems((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeItem = (id) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const clearCart = () => setItems([]);

  const totalCount = useMemo(
    () => items.reduce((sum, item) => sum + (item.quantity || 1), 0),
    [items]
  );

  const totalPrice = useMemo(
    () => items.reduce((sum, item) => sum + item.unitPrice * (item.quantity || 1), 0),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      isOpen,
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
      toggleCart: () => setIsOpen((v) => !v),
      addProduct,
      addCustomBlend,
      updateQuantity,
      removeItem,
      clearCart,
      totalCount,
      totalPrice,
    }),
    [items, isOpen, totalCount, totalPrice]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used inside CartProvider");
  }
  return ctx;
}

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const CART_STORAGE_KEY = "sneha_cart_v1";
const CartContext = createContext(null);

function loadStoredCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function CartProvider({ children }) {
  const [cart, setCart] = useState(loadStoredCart);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [takeaway, setTakeaway] = useState(true);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  const changeItem = useCallback((itemId, delta) => {
    setCart((prev) => {
      const nextQty = (prev[itemId] || 0) + delta;
      const next = { ...prev };
      if (nextQty <= 0) {
        delete next[itemId];
      } else {
        next[itemId] = nextQty;
      }
      return next;
    });
  }, []);

  const clear = useCallback(() => setCart({}), []);

  const itemCount = useMemo(
    () => Object.values(cart).reduce((sum, qty) => sum + qty, 0),
    [cart]
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        itemCount,
        changeItem,
        clear,
        drawerOpen,
        setDrawerOpen,
        takeaway,
        setTakeaway,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}

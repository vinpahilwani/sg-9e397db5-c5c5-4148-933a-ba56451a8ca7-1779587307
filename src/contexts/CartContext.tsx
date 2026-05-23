import { createContext, useContext, useState, useEffect, ReactNode } from "react";

export interface CartItem {
  id: string;
  tool_id: string;
  tool_name: string;
  tool_code: string;
  category: string;
  price: number;
  is_free: boolean;
}

interface CartContextType {
  items: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (toolId: string) => void;
  clearCart: () => void;
  itemCount: number;
  subtotal: number;
  gstAmount: number;
  totalAmount: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  // Load cart from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("pgrt_cart");
    if (saved) {
      try {
        setItems(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load cart:", e);
      }
    }
  }, []);

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem("pgrt_cart", JSON.stringify(items));
  }, [items]);

  const addToCart = (item: CartItem) => {
    setItems((prev) => {
      // Check if already in cart
      if (prev.find((i) => i.tool_id === item.tool_id)) {
        return prev;
      }
      return [...prev, item];
    });
  };

  const removeFromCart = (toolId: string) => {
    setItems((prev) => prev.filter((item) => item.tool_id !== toolId));
  };

  const clearCart = () => {
    setItems([]);
  };

  const itemCount = items.length;
  const subtotal = items.reduce((sum, item) => sum + (item.is_free ? 0 : item.price), 0);
  const gstAmount = Math.round(subtotal * 0.18); // 18% GST
  const totalAmount = subtotal + gstAmount;

  return (
    <CartContext.Provider value={{ items, addToCart, removeFromCart, clearCart, itemCount, subtotal, gstAmount, totalAmount }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within CartProvider");
  }
  return context;
}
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
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  totalAmount: number;
  isGujarat: boolean;
  setIsGujarat: (isGujarat: boolean) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isGujarat, setIsGujarat] = useState(true); // Default to Gujarat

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
    
    const savedState = localStorage.getItem("pgrt_user_state");
    if (savedState) {
      setIsGujarat(savedState === "gujarat");
    }
  }, []);

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem("pgrt_cart", JSON.stringify(items));
  }, [items]);

  // Save state preference
  useEffect(() => {
    localStorage.setItem("pgrt_user_state", isGujarat ? "gujarat" : "other");
  }, [isGujarat]);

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
  
  // Gujarat: CGST 9% + SGST 9% = 18% total
  // Other states: IGST 18%
  const cgstAmount = isGujarat ? Math.round(subtotal * 0.09) : 0;
  const sgstAmount = isGujarat ? Math.round(subtotal * 0.09) : 0;
  const igstAmount = isGujarat ? 0 : Math.round(subtotal * 0.18);
  const totalAmount = subtotal + (isGujarat ? cgstAmount + sgstAmount : igstAmount);

  return (
    <CartContext.Provider value={{ 
      items, 
      addToCart, 
      removeFromCart, 
      clearCart, 
      itemCount, 
      subtotal, 
      cgstAmount, 
      sgstAmount, 
      igstAmount, 
      totalAmount,
      isGujarat,
      setIsGujarat
    }}>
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
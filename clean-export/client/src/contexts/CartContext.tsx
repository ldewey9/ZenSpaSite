import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { Service } from "@shared/schema";

interface CartItem {
  id: string;
  sessionId: string;
  serviceId: string;
  quantity: number;
  addedAt: string;
  service: Service;
}

interface CartContextType {
  items: CartItem[];
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  addToCart: (serviceId: string) => void;
  removeFromCart: (serviceId: string) => void;
  clearCart: () => void;
  totalAmount: number;
  totalItems: number;
  isLoading: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}

function generateSessionId() {
  return crypto.randomUUID();
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [sessionId, setSessionId] = useState<string>("");
  const [isOpen, setIsOpen] = useState(false);
  const queryClient = useQueryClient();

  useEffect(() => {
    // Get or create session ID
    let storedSessionId = localStorage.getItem("cart-session-id");
    if (!storedSessionId) {
      storedSessionId = generateSessionId();
      localStorage.setItem("cart-session-id", storedSessionId);
    }
    setSessionId(storedSessionId);
  }, []);

  // Fetch cart items
  const { data: items = [], isLoading } = useQuery<CartItem[]>({
    queryKey: ["/api/cart", sessionId],
    enabled: !!sessionId,
  });

  // Add to cart mutation
  const addToCartMutation = useMutation({
    mutationFn: async (serviceId: string) => {
      const response = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, serviceId, quantity: 1 }),
      });
      if (!response.ok) throw new Error("Failed to add to cart");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart", sessionId] });
    },
  });

  // Remove from cart mutation
  const removeFromCartMutation = useMutation({
    mutationFn: async (serviceId: string) => {
      const response = await fetch(`/api/cart/${sessionId}/${serviceId}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Failed to remove from cart");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart", sessionId] });
    },
  });

  // Clear cart mutation
  const clearCartMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch(`/api/cart/${sessionId}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Failed to clear cart");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart", sessionId] });
    },
  });

  const addToCart = (serviceId: string) => {
    addToCartMutation.mutate(serviceId);
    setIsOpen(true); // Open cart when item is added
  };

  const removeFromCart = (serviceId: string) => {
    removeFromCartMutation.mutate(serviceId);
  };

  const clearCart = () => {
    clearCartMutation.mutate();
  };

  const totalAmount = items.reduce(
    (sum: number, item: CartItem) => sum + (item.service?.price || 0) * item.quantity,
    0
  );

  const totalItems = items.reduce(
    (sum: number, item: CartItem) => sum + item.quantity,
    0
  );

  const value: CartContextType = {
    items,
    isOpen,
    setIsOpen,
    addToCart,
    removeFromCart,
    clearCart,
    totalAmount,
    totalItems,
    isLoading,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}
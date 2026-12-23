import {
  createContext,
  useContext,
  useState,
   useEffect,
  type ReactNode
} from "react";

// Define the structure of a cart item
export interface CartItem {
  id: number;
  name: string;
  category: string;
  price: number;
  image: string;
  description: string;
   color?: string | null;
  quantity: number;
}

// Define the functions our cart will provide
interface CartContextType {
  cartItems: CartItem[];
  addToCart: (product: Omit<CartItem, "quantity">) => void;
  increaseQuantity: (id: number) => void;
  decreaseQuantity: (id: number) => void;
  removeFromCart: (id: number) => void;
  clearCart: () => void;
  notification: string;
  setNotification: (message: string) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

// Cart Provider
export function CartProvider({ children }: { children: ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
  try {
    const savedCart = localStorage.getItem("shallom-cart");
    return savedCart ? JSON.parse(savedCart) : [];
  } catch {
    return [];
  }
});

  const [notification, setNotification] = useState("");

  // Save cart items whenever they change
useEffect(() => {
  localStorage.setItem("shallom-cart", JSON.stringify(cartItems));
}, [cartItems]);

  // Add product to cart
  const addToCart = (product: Omit<CartItem, "quantity">) => {
    setCartItems((previousItems) => {
      const existingProduct = previousItems.find(
        (item) => item.id === product.id
      );

      if (existingProduct) {
        return previousItems.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...previousItems, { ...product, quantity: 1 }];
    });
  };

  // Increase product quantity
  const increaseQuantity = (id: number) => {
    setCartItems((previousItems) =>
      previousItems.map((item) =>
        item.id === id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    );
  };

  // Decrease product quantity
  const decreaseQuantity = (id: number) => {
    setCartItems((previousItems) =>
      previousItems.map((item) =>
        item.id === id && item.quantity > 1
          ? { ...item, quantity: item.quantity - 1 }
          : item
      )
    );
  };

  // Remove product from cart
  const removeFromCart = (id: number) => {
    setCartItems((previousItems) =>
      previousItems.filter((item) => item.id !== id)
    );
  };

  // Clear the entire cart
const clearCart = () => {
  setCartItems([]);
};

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        increaseQuantity,
        decreaseQuantity,
        removeFromCart,
         clearCart,
        notification,
        setNotification
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

// Custom hook for accessing the cart
export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }

  return context;
}
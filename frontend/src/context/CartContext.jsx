import { createContext, useState, useEffect } from 'react';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const DELIVERY_FEE = 1500;

  useEffect(() => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      setCartItems(JSON.parse(savedCart));
    }
  }, []);

  const addToCart = (item) => {
    const existingItem = cartItems.find((i) => i._id === item._id);
    let updatedCart;

    if (existingItem) {
      updatedCart = cartItems.map((i) =>
        i._id === item._id
          ? { ...i, quantity: i.quantity + (item.quantity || 1) }
          : i
      );
    } else {
      updatedCart = [...cartItems, { ...item, quantity: item.quantity || 1 }];
    }

    setCartItems(updatedCart);
    localStorage.setItem('cart', JSON.stringify(updatedCart));
  };

  const removeFromCart = (itemId) => {
    const updatedCart = cartItems.filter((i) => i._id !== itemId);
    setCartItems(updatedCart);
    localStorage.setItem('cart', JSON.stringify(updatedCart));
  };

  const updateQuantity = (itemId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(itemId);
      return;
    }
    const updatedCart = cartItems.map((i) =>
      i._id === itemId ? { ...i, quantity } : i
    );
    setCartItems(updatedCart);
    localStorage.setItem('cart', JSON.stringify(updatedCart));
  };

  const clearCart = () => {
    setCartItems([]);
    localStorage.removeItem('cart');
  };

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.itemsPrice * item.quantity,
    0
  );

  const total = subtotal + DELIVERY_FEE;

  const value = {
    cartItems,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    subtotal,
    total,
    deliveryFee: DELIVERY_FEE,
    itemCount: cartItems.length,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

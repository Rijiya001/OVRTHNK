import { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext();

export const useAppContext = () => useContext(AppContext);

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('ovrthnk_user');
      return saved ? JSON.parse(saved) : null;
    } catch { return null; }
  });
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem('ovrthnk_cart');
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isSuccessOpen, setIsSuccessOpen] = useState(false);
  const [cartBounce, setCartBounce] = useState(false);

  const login = (userData) => {
    setUser(userData);
    localStorage.setItem('ovrthnk_user', JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('ovrthnk_user');
  };

  const addToCart = (product, size = 'M') => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id && item.size === size);
      const newCart = existing
        ? prev.map(item => item.id === product.id && item.size === size ? { ...item, qty: item.qty + 1 } : item)
        : [...prev, { ...product, qty: 1, size }];
      localStorage.setItem('ovrthnk_cart', JSON.stringify(newCart));
      return newCart;
    });
    setCartBounce(true);
    setIsCartOpen(true);
    setTimeout(() => setCartBounce(false), 400);
  };

  const removeFromCart = (id, size) => {
    setCart(prev => {
      const newCart = prev.filter(item => !(item.id === id && item.size === size));
      localStorage.setItem('ovrthnk_cart', JSON.stringify(newCart));
      return newCart;
    });
  };

  const clearCart = () => {
    setCart([]);
    localStorage.removeItem('ovrthnk_cart');
  };

  return (
    <AppContext.Provider value={{ 
      user, login, logout, cart, addToCart, removeFromCart, clearCart,
      isCartOpen, setIsCartOpen, isCheckoutOpen, setIsCheckoutOpen, isSuccessOpen, setIsSuccessOpen, cartBounce
    }}>
      {children}
    </AppContext.Provider>
  );
};

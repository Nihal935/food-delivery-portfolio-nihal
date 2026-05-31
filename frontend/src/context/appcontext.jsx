import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { loadUser, saveUser, clearSession, loadSettings, saveSettings } from './api';

const AuthContext = createContext(null);
const ThemeContext = createContext(null);
const CartContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => loadUser());
  const [loading, setLoading] = useState(false);

  const login = useCallback((user, isAdmin) => {
    saveUser(user, isAdmin);
    setSession({ user, isAdmin });
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setSession(null);
  }, []);

  const updateUser = useCallback((user) => {
    const isAdmin = session?.isAdmin || false;
    saveUser(user, isAdmin);
    setSession({ user, isAdmin });
  }, [session]);

  return (
    <AuthContext.Provider value={{ session, login, logout, updateUser, loading, setLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => loadSettings().theme || 'light');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    const settings = loadSettings();
    saveSettings({ ...settings, theme });
  }, [theme]);

  const toggleTheme = () => setTheme(t => t === 'light' ? 'dark' : 'light');

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);

  const addItem = useCallback((product) => {
    setItems(prev => {
      const existing = prev.find(i => i.id === product.id);
      if (existing) {
        return prev.map(i => i.id === product.id ? { ...i, qty: i.qty + 1 } : i);
      }
      return [...prev, { ...product, qty: 1 }];
    });
  }, []);

  const removeItem = useCallback((id) => {
    setItems(prev => prev.filter(i => i.id !== id));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, clearCart, total, count: items.length }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}

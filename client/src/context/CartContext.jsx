import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../services/api';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);
export const useCart = () => useContext(CartContext);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState({ items: [] });
  const [wishlist, setWishlist] = useState([]);

  const load = useCallback(async () => {
    if (!user || user.role !== 'customer') {
      setCart({ items: [] });
      setWishlist([]);
      return;
    }
    try {
      const [c, w] = await Promise.all([api.get('/cart'), api.get('/wishlist')]);
      setCart(c.data);
      setWishlist(w.data.products.map((p) => p._id));
    } catch (e) {
      /* ignore */
    }
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const addToCart = async (productId, quantity = 1, variant = '') => {
    try {
      const { data } = await api.post('/cart', { productId, quantity, variant });
      setCart(data);
      toast.success('Added to cart');
      return true;
    } catch (e) {
      toast.error(errMsg(e));
      return false;
    }
  };

  const updateItem = async (itemId, quantity) => {
    try {
      const { data } = await api.put(`/cart/${itemId}`, { quantity });
      setCart(data);
    } catch (e) {
      toast.error(errMsg(e));
    }
  };

  const removeItem = async (itemId) => {
    try {
      const { data } = await api.delete(`/cart/${itemId}`);
      setCart(data);
      toast.success('Item removed');
    } catch (e) {
      toast.error(errMsg(e));
    }
  };

  const toggleWish = async (productId) => {
    try {
      const { data } = await api.post(`/wishlist/${productId}`);
      setWishlist(data.products.map((p) => p._id));
    } catch (e) {
      toast.error(errMsg(e));
    }
  };

  const count = cart.items?.reduce((s, i) => s + i.quantity, 0) || 0;
  const subtotal = cart.items?.reduce((s, i) => s + (i.product ? i.product.price * i.quantity : 0), 0) || 0;

  return (
    <CartContext.Provider value={{ cart, wishlist, count, subtotal, addToCart, updateItem, removeItem, toggleWish, reload: load }}>
      {children}
    </CartContext.Provider>
  );
}

import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';

const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
  const { user } = useAuth();
  const [wishlist, setWishlist] = useState(() => {
    try {
      const saved = localStorage.getItem('desiDeals_wishlist');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('desiDeals_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  // Sync with user's wishlist from profile if logged in
  useEffect(() => {
    if (user?.wishlist && Array.isArray(user.wishlist)) {
      setWishlist(user.wishlist.map(item => (typeof item === 'string' ? item : item._id)));
    }
  }, [user]);

  const toggleWishlist = async (productId) => {
    const isPresent = wishlist.includes(productId);
    const updated = isPresent
      ? wishlist.filter(id => id !== productId)
      : [...wishlist, productId];

    setWishlist(updated);

    if (user?.token) {
      try {
        await api.post('/auth/wishlist/toggle', { productId });
      } catch (err) {
        // keep local state
      }
    }
  };

  const isInWishlist = (productId) => wishlist.includes(productId);

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        wishlistCount: wishlist.length,
        toggleWishlist,
        isInWishlist
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);

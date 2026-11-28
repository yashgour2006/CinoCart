import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

// Maximum quantity allowed per product in cart
const MAX_QTY_PER_PRODUCT = 10;

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem('desiDeals_cart');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('desiDeals_cart', JSON.stringify(cartItems));
  }, [cartItems]);

  const addToCart = (product, qty = 1, size = 'Free Size', color = 'Standard') => {
    setCartItems(prev => {
      // Find matching item by product id, size and color
      const existingIndex = prev.findIndex(
        item => item.product === product._id && item.size === size && item.color === color
      );

      if (existingIndex > -1) {
        const updated = [...prev];
        const newQty = updated[existingIndex].qty + qty;
        // Limit by available stock AND max qty per product
        const maxAllowed = Math.min(product.stock || 50, MAX_QTY_PER_PRODUCT);
        updated[existingIndex].qty = Math.min(newQty, maxAllowed);
        return updated;
      } else {
        const maxAllowed = Math.min(product.stock || 50, MAX_QTY_PER_PRODUCT);
        return [
          ...prev,
          {
            product: product._id,
            name: product.name,
            slug: product.slug,
            image: (product.images && product.images[0]) || '',
            price: product.sellingPrice,
            mrp: product.mrp || Math.round(product.sellingPrice * 1.5),
            supplierPrice: product.supplierPrice || 0,
            stock: product.stock || 50,
            qty: Math.min(qty, maxAllowed),
            size,
            color
          }
        ];
      }
    });
  };

  const removeFromCart = (productId, size, color) => {
    setCartItems(prev =>
      prev.filter(
        item => !(item.product === productId && item.size === size && item.color === color)
      )
    );
  };

  const updateQuantity = (productId, size, color, newQty) => {
    if (newQty <= 0) {
      removeFromCart(productId, size, color);
      return;
    }
    setCartItems(prev =>
      prev.map(item => {
        if (item.product === productId && item.size === size && item.color === color) {
          // Limit by available stock AND max qty per product
          const maxAllowed = Math.min(item.stock, MAX_QTY_PER_PRODUCT);
          return { ...item, qty: Math.min(newQty, maxAllowed) };
        }
        return item;
      })
    );
  };

  const clearCart = () => {
    setCartItems([]);
    localStorage.removeItem('desiDeals_cart');
  };

  // Calculations
  const cartCount = cartItems.reduce((acc, item) => acc + item.qty, 0);
  const subtotal = cartItems.reduce((acc, item) => acc + item.price * item.qty, 0);
  const totalMrp = cartItems.reduce((acc, item) => acc + (item.mrp || item.price) * item.qty, 0);
  const totalSavings = Math.max(0, totalMrp - subtotal);
  // Free delivery for all products
  const shippingCharge = 0;
  const totalAmount = subtotal + shippingCharge;

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        subtotal,
        totalMrp,
        totalSavings,
        shippingCharge,
        totalAmount,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);

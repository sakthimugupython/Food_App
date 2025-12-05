import api from './api';

export interface CartItem {
  id: number;
  food_item: {
    id: number;
    name: string;
    description: string;
    price: number;
    restaurant_name: string;
    image_url?: string;
  };
  quantity: number;
  subtotal: number;
}

export interface Cart {
  items: CartItem[];
  total_price: number;
  total_items: number;
}

export const cartAPI = {
  // Get current user's cart
  getCart: async (): Promise<Cart> => {
    const response = await api.get('/cart/');
    return response.data;
  },

  // Add item to cart
  addToCart: async (foodItemId: number, quantity: number = 1): Promise<Cart> => {
    const response = await api.post('/cart/add/', {
      food_item_id: foodItemId,
      quantity,
    });
    return response.data;
  },

  // Update cart item quantity
  updateCartItem: async (itemId: number, quantity: number): Promise<Cart> => {
    const response = await api.put(`/cart/update/${itemId}/`, {
      quantity,
    });
    return response.data;
  },

  // Remove item from cart
  removeFromCart: async (itemId: number): Promise<Cart> => {
    const response = await api.delete(`/cart/remove/${itemId}/`);
    return response.data;
  },

  // Clear entire cart
  clearCart: async (): Promise<Cart> => {
    const response = await api.delete('/cart/clear/');
    return response.data;
  },
};

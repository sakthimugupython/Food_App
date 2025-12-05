import api from './api';

export interface OrderItem {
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
  price: number;
  subtotal: number;
}

export interface Order {
  id: number;
  restaurant: {
    id: number;
    name: string;
    cuisine: string;
    address: string;
    rating: number;
  };
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivered' | 'cancelled';
  status_display: string;
  total_amount: number;
  delivery_address: string;
  phone_number: string;
  special_instructions: string;
  items: OrderItem[];
  created_at: string;
  updated_at: string;
}

export interface CreateOrderData {
  delivery_address: string;
  phone_number: string;
  special_instructions?: string;
}

export const orderAPI = {
  // Get user's orders
  getOrders: async (): Promise<Order[]> => {
    const response = await api.get('/orders/');
    return response.data;
  },

  // Get order details
  getOrder: async (orderId: number): Promise<Order> => {
    const response = await api.get(`/orders/${orderId}/`);
    return response.data;
  },

  // Create new order
  createOrder: async (orderData: CreateOrderData): Promise<Order> => {
    const response = await api.post('/orders/create/', orderData);
    return response.data;
  },

  // Cancel order
  cancelOrder: async (orderId: number): Promise<Order> => {
    const response = await api.put(`/orders/${orderId}/cancel/`);
    return response.data;
  },
};

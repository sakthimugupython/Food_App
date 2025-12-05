import api from './api';

export interface Restaurant {
  id: number;
  name: string;
  cuisine: string;
  address: string;
  phone: string;
  rating: number;
  image_url?: string;
  created_at: string;
}

export interface FoodItem {
  id: number;
  restaurant: number;
  restaurant_name: string;
  name: string;
  description: string;
  price: number;
  category: string;
  is_available: boolean;
  image_url?: string;
  preparation_time: number;
  created_at: string;
}

export const foodAPI = {
  // Get all restaurants
  getRestaurants: async (): Promise<Restaurant[]> => {
    const response = await api.get('/restaurants/');
    return response.data;
  },

  // Get food items (optionally filtered by restaurant)
  getFoodItems: async (restaurantId?: number): Promise<FoodItem[]> => {
    const url = restaurantId ? `/food-items/?restaurant_id=${restaurantId}` : '/food-items/';
    const response = await api.get(url);
    return response.data;
  },
};

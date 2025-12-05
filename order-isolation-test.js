// ORDER ISOLATION TEST
// Use this to test order placement step by step

import { orderAPI } from './services/order-api';
import { cartAPI } from './services/cart-api';

export const isolateOrderIssue = async (checkoutData) => {
  console.log('🔬 === ORDER ISOLATION TEST ===\n');
  
  try {
    // Step 1: Get fresh cart data
    console.log('📦 Step 1: Getting fresh cart...');
    const freshCart = await cartAPI.getCart();
    console.log('- Cart items:', freshCart.items.length);
    console.log('- Cart restaurants:', freshCart.items.map(item => item.food_item.restaurant_name));
    
    if (freshCart.items.length === 0) {
      return { success: false, error: 'Cart is empty' };
    }
    
    // Step 2: Check restaurant consistency
    const restaurants = [...new Set(freshCart.items.map(item => item.food_item.restaurant_name))];
    if (restaurants.length > 1) {
      return { success: false, error: 'Mixed restaurants detected', restaurants };
    }
    
    // Step 3: Validate checkout data
    if (!checkoutData.delivery_address || checkoutData.delivery_address.length < 5) {
      return { success: false, error: 'Invalid delivery address' };
    }
    
    if (!checkoutData.phone_number || checkoutData.phone_number.length < 3) {
      return { success: false, error: 'Invalid phone number' };
    }
    
    // Step 4: Test order creation with exact same data
    console.log('🌐 Step 4: Testing order creation...');
    console.log('📤 Exact data being sent:', JSON.stringify(checkoutData, null, 2));
    
    const order = await orderAPI.createOrder(checkoutData);
    console.log('✅ Order created successfully:', order.id);
    
    // Step 5: Verify cart was cleared
    console.log('📦 Step 5: Verifying cart was cleared...');
    const cartAfter = await cartAPI.getCart();
    console.log('- Cart items after order:', cartAfter.items.length);
    
    return { 
      success: true, 
      order,
      cartBefore: freshCart,
      cartAfter,
      message: 'Order placement works perfectly!'
    };
    
  } catch (error) {
    console.error('❌ Isolation test failed:', error);
    console.error('Error response:', error.response?.data);
    console.error('Error status:', error.response?.status);
    
    return { 
      success: false, 
      error: error.response?.data || error.message,
      status: error.response?.status
    };
  }
};

// HOW TO USE:
// 1. Import: import { isolateOrderIssue } from "./order-isolation-test";
// 2. Call: const result = await isolateOrderIssue(checkoutData);
// 3. Check: console.log(result);

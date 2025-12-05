// ORDER PLACEMENT DEBUG TOOL
// Use this to debug order placement issues

import { orderAPI } from './services/order-api';
import { cartAPI } from './services/cart-api';

export const debugOrderPlacement = async (checkoutData) => {
  console.log('🔍 === ORDER PLACEMENT DEBUG ===\n');
  
  try {
    // Step 1: Check cart before order
    console.log('📦 Step 1: Checking cart before order...');
    const cartBefore = await cartAPI.getCart();
    console.log('Cart items:', cartBefore.items.length);
    console.log('Cart total:', cartBefore.total_price);
    
    if (cartBefore.items.length === 0) {
      console.log('❌ Cart is empty - cannot place order');
      return { success: false, error: 'Cart is empty' };
    }
    
    // Step 2: Validate checkout data
    console.log('\n📋 Step 2: Validating checkout data...');
    console.log('Delivery address:', checkoutData.delivery_address ? '✅' : '❌ Missing');
    console.log('Phone number:', checkoutData.phone_number ? '✅' : '❌ Missing');
    console.log('Special instructions:', checkoutData.special_instructions || 'None');
    
    if (!checkoutData.delivery_address || !checkoutData.phone_number) {
      console.log('❌ Missing required checkout fields');
      return { success: false, error: 'Missing checkout fields' };
    }
    
    // Step 3: Create order
    console.log('\n🛒 Step 3: Creating order...');
    const order = await orderAPI.createOrder(checkoutData);
    console.log('✅ Order created successfully!');
    console.log('Order ID:', order.id);
    console.log('Order status:', order.status);
    console.log('Order total:', order.total_amount);
    
    // Step 4: Check cart after order
    console.log('\n📦 Step 4: Checking cart after order...');
    const cartAfter = await cartAPI.getCart();
    console.log('Cart items after order:', cartAfter.items.length);
    console.log('Cart total after order:', cartAfter.total_price);
    
    if (cartAfter.items.length > 0) {
      console.log('⚠️  Warning: Cart still has items after order');
    } else {
      console.log('✅ Cart cleared successfully');
    }
    
    console.log('\n🎉 ORDER PLACEMENT COMPLETE!');
    return { success: true, order, cartBefore, cartAfter };
    
  } catch (error) {
    console.error('\n❌ ORDER PLACEMENT FAILED:');
    console.error('Error:', error);
    console.error('Error details:', error.detail || error.message);
    
    // Check if it's an authentication error
    if (error.status === 401) {
      console.log('🔐 Authentication error - please login again');
    }
    
    // Check if it's a validation error
    if (error.status === 400) {
      console.log('📝 Validation error - check checkout data');
    }
    
    return { success: false, error };
  }
};

// QUICK TEST FUNCTION
export const testOrderPlacement = async () => {
  const testCheckoutData = {
    delivery_address: '123 Test Street, Test City',
    phone_number: '123-456-7890',
    special_instructions: 'Test order please'
  };
  
  console.log('🧪 TESTING ORDER PLACEMENT...');
  const result = await debugOrderPlacement(testCheckoutData);
  
  if (result.success) {
    console.log('✅ Test successful! Order placement works.');
  } else {
    console.log('❌ Test failed. Check error details above.');
  }
  
  return result;
};

console.log('\n📋 HOW TO USE:');
console.log('1. Import: import { debugOrderPlacement } from "./order-debug";');
console.log('2. Call: await debugOrderPlacement(checkoutData);');
console.log('3. Check console for detailed step-by-step debugging\n');

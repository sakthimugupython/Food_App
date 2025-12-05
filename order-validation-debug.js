// ORDER VALIDATION DEBUG TOOL
// Use this to debug 400 errors in order placement

export const debugOrderValidation = async (checkoutData, cart) => {
  console.log('🔍 === ORDER VALIDATION DEBUG ===\n');
  
  // Step 1: Check cart state
  console.log('📦 Step 1: Cart Validation');
  console.log('- Cart exists:', !!cart);
  console.log('- Cart items count:', cart?.items?.length || 0);
  console.log('- Cart total:', cart?.total_price || 0);
  
  if (!cart) {
    return { success: false, error: 'Cart not loaded' };
  }
  
  if (cart.items.length === 0) {
    return { success: false, error: 'Cart is empty' };
  }
  
  // Step 2: Check restaurant consistency
  console.log('\n🏪 Step 2: Restaurant Consistency Check');
  const restaurants = cart.items.map(item => item.food_item.restaurant_name);
  const uniqueRestaurants = [...new Set(restaurants)];
  console.log('- Restaurants in cart:', restaurants);
  console.log('- Unique restaurants:', uniqueRestaurants);
  
  if (uniqueRestaurants.length > 1) {
    return { 
      success: false, 
      error: 'Cannot order items from different restaurants. Please remove items from other restaurants.',
      details: { restaurants: uniqueRestaurants }
    };
  }
  
  // Step 3: Validate checkout data
  console.log('\n📋 Step 3: Checkout Data Validation');
  console.log('- Delivery address:', checkoutData.delivery_address ? '✅' : '❌ Missing');
  console.log('- Phone number:', checkoutData.phone_number ? '✅' : '❌ Missing');
  console.log('- Special instructions:', checkoutData.special_instructions || 'None');
  
  if (!checkoutData.delivery_address || checkoutData.delivery_address.trim().length < 5) {
    return { 
      success: false, 
      error: 'Delivery address is required and must be at least 5 characters long' 
    };
  }
  
  if (!checkoutData.phone_number || checkoutData.phone_number.trim().length < 3) {
    return { 
      success: false, 
      error: 'Phone number is required and must be at least 3 characters long' 
    };
  }
  
  // Step 4: Check data types and formats
  console.log('\n🔧 Step 4: Data Format Check');
  console.log('- Address type:', typeof checkoutData.delivery_address);
  console.log('- Phone type:', typeof checkoutData.phone_number);
  console.log('- Address length:', checkoutData.delivery_address.length);
  console.log('- Phone length:', checkoutData.phone_number.length);
  
  // Step 5: Simulate backend validation
  console.log('\n🌐 Step 5: Backend Validation Simulation');
  const simulatedOrderData = {
    delivery_address: checkoutData.delivery_address,
    phone_number: checkoutData.phone_number,
    special_instructions: checkoutData.special_instructions || '',
  };
  
  console.log('- Data that will be sent:', JSON.stringify(simulatedOrderData, null, 2));
  
  console.log('\n✅ All validations passed!');
  return { 
    success: true, 
    message: 'Order data is valid and should be accepted by backend',
    orderData: simulatedOrderData
  };
};

// QUICK FIX SUGGESTIONS
export const suggestOrderFixes = (validationResult) => {
  if (validationResult.success) {
    console.log('🎉 Order validation passed! The issue might be:');
    console.log('1. Backend server error');
    console.log('2. Network connectivity issue');
    console.log('3. Authentication token expired');
    return;
  }
  
  console.log('\n🔧 SUGGESTED FIXES:');
  
  switch (validationResult.error) {
    case 'Cart not loaded':
      console.log('💡 Wait for cart to load, then try again');
      break;
    case 'Cart is empty':
      console.log('💡 Add items to cart before placing order');
      break;
    case 'Cannot order items from different restaurants':
      console.log('💡 Remove items from other restaurants');
      console.log('📝 Current restaurants:', validationResult.details.restaurants);
      break;
    case validationResult.error.includes('Delivery address'):
      console.log('💡 Enter a valid delivery address (at least 5 characters)');
      break;
    case validationResult.error.includes('Phone number'):
      console.log('💡 Enter a valid phone number (at least 3 characters)');
      break;
    default:
      console.log('💡 Check console for detailed error information');
  }
};

console.log('\n📋 HOW TO USE:');
console.log('1. Import: import { debugOrderValidation, suggestOrderFixes } from "./order-validation-debug";');
console.log('2. Call: const result = await debugOrderValidation(checkoutData, cart);');
console.log('3. Get fixes: suggestOrderFixes(result);');

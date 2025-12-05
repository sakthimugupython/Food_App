// Add this to your home screen or any component to test auth
import React, { useEffect } from 'react';
import { checkAuthStatus, testAuthToken } from './debug-auth';
import { authAPI } from './services/api';

const AuthTest = () => {
  useEffect(() => {
    const runAuthTest = async () => {
      console.log('🔍 Running authentication test...');
      
      // Check if user is logged in
      const { token, user } = await checkAuthStatus();
      
      if (!token) {
        console.log('❌ No authentication token found');
        console.log('💡 Please login first before trying to add items to cart');
        return;
      }
      
      // Test if token is valid
      const isValid = await testAuthToken();
      
      if (!isValid) {
        console.log('❌ Authentication token is invalid or expired');
        console.log('💡 Please login again to get a fresh token');
        return;
      }
      
      console.log('✅ Authentication is working correctly');
    };
    
    runAuthTest();
  }, []);
  
  return null; // This is just for testing, no UI needed
};

// QUICK FIXES TO TRY:

// 1. Make sure you're logged in:
// - Go to login screen
// - Enter your credentials
// - Check console for "Login successful" message

// 2. Clear storage and re-login:
// await AsyncStorage.clear();
// Then login again

// 3. Check if token is being saved during login:
// In your login success handler, make sure you see:
// await AsyncStorage.setItem('authToken', access);
// await AsyncStorage.setItem('user', JSON.stringify(user));

export default AuthTest;

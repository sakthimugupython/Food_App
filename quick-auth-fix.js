// QUICK AUTHENTICATION FIX
// Add this to your home screen component to fix auth issues

import React, { useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authAPI } from './services/api';

const QuickAuthFix = () => {
  useEffect(() => {
    const fixAuth = async () => {
      console.log('🔧 QUICK AUTH FIX STARTED');
      
      // Step 1: Check current auth state
      const token = await AsyncStorage.getItem('authToken');
      const user = await AsyncStorage.getItem('user');
      
      console.log('📱 Current auth state:');
      console.log('- Token exists:', !!token);
      console.log('- User exists:', !!user);
      
      if (!token) {
        console.log('❌ NO TOKEN - You need to login first!');
        console.log('💡 Please go to login screen and login');
        return;
      }
      
      // Step 2: Test if token works
      try {
        console.log('🌐 Testing token...');
        const response = await fetch('http://192.168.1.6:8000/api/cart/', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
        
        if (response.status === 401) {
          console.log('❌ TOKEN INVALID - Clearing and redirecting to login');
          await AsyncStorage.multiRemove(['authToken', 'refreshToken', 'user']);
          console.log('🧹 Cleared invalid tokens. Please login again.');
          // You might want to navigate to login here:
          // router.push('/login');
          return;
        }
        
        if (response.ok) {
          console.log('✅ AUTH IS WORKING! Token is valid');
          const cartData = await response.json();
          console.log('🛒 Cart data:', cartData);
        }
      } catch (error) {
        console.log('❌ NETWORK ERROR:', error.message);
        console.log('💡 Make sure Django server is running on http://192.168.1.6:8000');
      }
    };
    
    fixAuth();
  }, []);
  
  return null;
};

// ADD THIS TO YOUR HOME SCREEN:
// import { QuickAuthFix } from './quick-auth-fix';
// In your component: <QuickAuthFix />

export default QuickAuthFix;

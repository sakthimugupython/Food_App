// AUTHENTICATION CHECK AND FIX
// Add this to any component to check and fix auth issues

import AsyncStorage from '@react-native-async-storage/async-storage';
import { authAPI } from './services/api';

export const checkAndFixAuth = async () => {
  console.log('\n🔍 === AUTHENTICATION CHECK ===\n');
  
  // Step 1: Check stored tokens
  const token = await AsyncStorage.getItem('authToken');
  const user = await AsyncStorage.getItem('user');
  
  console.log('📱 Stored data:');
  console.log('- Token exists:', !!token);
  console.log('- User exists:', !!user);
  console.log('- Token length:', token?.length || 0);
  
  if (!token) {
    console.log('❌ NO TOKEN FOUND');
    console.log('💡 You need to login first');
    return { authenticated: false, action: 'LOGIN_REQUIRED' };
  }
  
  // Step 2: Test token with API
  console.log('\n🌐 Testing token...');
  try {
    const response = await fetch('http://192.168.1.6:8000/api/cart/', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    
    console.log('📊 Response status:', response.status);
    
    if (response.status === 401) {
      console.log('❌ TOKEN INVALID/EXPIRED');
      console.log('🧹 Clearing invalid tokens...');
      await AsyncStorage.multiRemove(['authToken', 'refreshToken', 'user']);
      console.log('✅ Tokens cleared. Please login again.');
      return { authenticated: false, action: 'CLEAR_AND_LOGIN' };
    }
    
    if (response.ok) {
      console.log('✅ AUTHENTICATION WORKING!');
      const cartData = await response.json();
      console.log('🛒 Cart accessible:', cartData);
      return { authenticated: true, action: 'AUTH_OK' };
    }
    
    console.log('⚠️  Unexpected response:', response.status);
    return { authenticated: false, action: 'CHECK_SERVER' };
    
  } catch (error) {
    console.log('❌ NETWORK ERROR:', error.message);
    console.log('💡 Check if Django server is running');
    return { authenticated: false, action: 'CHECK_SERVER' };
  }
};

// QUICK LOGIN TEST
export const testLogin = async (email = 'mugu.7533@gmail.com', password = 'password123') => {
  console.log('\n🔐 TESTING LOGIN...');
  console.log('📧 Email:', email);
  
  try {
    const result = await authAPI.login(email, password);
    console.log('✅ LOGIN SUCCESS!');
    console.log('👤 User:', result.user.name || result.user.email);
    console.log('🔑 Token received:', !!result.access);
    return result;
  } catch (error) {
    console.log('❌ LOGIN FAILED:', error.detail);
    return null;
  }
};

// AUTO-FIX FUNCTION
export const autoFixAuth = async () => {
  console.log('🔧 AUTO-FIXING AUTHENTICATION...');
  
  const check = await checkAndFixAuth();
  
  switch (check.action) {
    case 'LOGIN_REQUIRED':
      console.log('👉 Please go to login screen and login');
      break;
    case 'CLEAR_AND_LOGIN':
      console.log('👉 Tokens cleared. Please login again');
      break;
    case 'CHECK_SERVER':
      console.log('👉 Make sure Django server is running:');
      console.log('   cd backend && python manage.py runserver');
      break;
    case 'AUTH_OK':
      console.log('🎉 Authentication is working! Cart should work now');
      break;
  }
  
  return check;
};

console.log('\n📋 HOW TO USE:');
console.log('1. Import: import { autoFixAuth } from "./auth-check";');
console.log('2. Call: await autoFixAuth();');
console.log('3. Follow the instructions\n');

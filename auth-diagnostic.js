// AUTHENTICATION DIAGNOSTIC TOOL
// Add this to any component to diagnose auth issues

import AsyncStorage from '@react-native-async-storage/async-storage';
import { authAPI } from './services/api';

export const runAuthDiagnostic = async () => {
  console.log('\n🔍 === AUTHENTICATION DIAGNOSTIC ===\n');
  
  // Step 1: Check stored auth data
  console.log('📱 Step 1: Checking stored auth data...');
  const token = await AsyncStorage.getItem('authToken');
  const user = await AsyncStorage.getItem('user');
  const refreshToken = await AsyncStorage.getItem('refreshToken');
  
  console.log('✅ Token found:', !!token);
  console.log('✅ User found:', !!user);
  console.log('✅ Refresh token found:', !!refreshToken);
  
  if (!token) {
    console.log('❌ PROBLEM: No authentication token found');
    console.log('💡 SOLUTION: Please login first');
    return false;
  }
  
  // Step 2: Test token with a simple API call
  console.log('\n🌐 Step 2: Testing authentication token...');
  
  try {
    const response = await fetch('http://192.168.1.6:8000/api/cart/', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    
    console.log('📊 API Response Status:', response.status);
    
    if (response.status === 401) {
      console.log('❌ PROBLEM: Token is invalid or expired');
      console.log('💡 SOLUTION: Please logout and login again');
      
      // Clear invalid tokens
      await AsyncStorage.multiRemove(['authToken', 'refreshToken', 'user']);
      console.log('🧹 Cleared invalid tokens');
      return false;
    }
    
    if (response.ok) {
      console.log('✅ SUCCESS: Authentication is working!');
      const data = await response.json();
      console.log('📦 Cart data:', data);
      return true;
    }
    
    console.log('⚠️  UNEXPECTED: Status', response.status);
    return false;
    
  } catch (error) {
    console.log('❌ PROBLEM: Network error');
    console.log('💡 SOLUTION: Check if backend server is running');
    console.log('🔧 Error details:', error.message);
    return false;
  }
};

// QUICK FIXES:
export const quickFixes = {
  // 1. Clear all storage and re-login
  clearAndRelogin: async () => {
    console.log('🧹 Clearing all storage...');
    await AsyncStorage.clear();
    console.log('✅ Storage cleared. Please login again.');
  },
  
  // 2. Test login with sample credentials
  testLogin: async () => {
    try {
      console.log('🔐 Testing login...');
      const result = await authAPI.login('test@example.com', 'password123');
      console.log('✅ Login test successful:', result);
      return result;
    } catch (error) {
      console.log('❌ Login test failed:', error);
      return null;
    }
  },
};

console.log('\n📋 HOW TO USE:');
console.log('1. Import: import { runAuthDiagnostic } from "./auth-diagnostic";');
console.log('2. Call: await runAuthDiagnostic();');
console.log('3. Follow the suggested solutions\n');

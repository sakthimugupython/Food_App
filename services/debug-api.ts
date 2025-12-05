import { authAPI } from './api';

// Test function to debug API connection
export const testAPIConnection = async () => {
  try {
    console.log('Testing API connection...');
    console.log('API Base URL:', 'http://192.168.1.10:8000/api');
    
    // Test with a simple GET request first
    const response = await fetch('http://192.168.1.10:8000/api/auth/login/', {
      method: 'OPTIONS',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    console.log('OPTIONS request status:', response.status);
    console.log('CORS headers:', response.headers);
    
    if (response.ok) {
      console.log('✅ API server is reachable');
      return true;
    } else {
      console.log('❌ API server returned error:', response.status);
      return false;
    }
  } catch (error) {
    console.error('❌ API connection test failed:', error);
    
    if (error instanceof TypeError && error.message.includes('Network request failed')) {
      console.log('💡 Possible solutions:');
      console.log('1. Make sure Django backend is running on http://192.168.1.10:8000');
      console.log('2. Check if Django allows requests from your IP (CORS settings)');
      console.log('3. For mobile devices, use your computer\'s IP address instead of localhost');
      console.log('   Example: http://192.168.1.10:8000/api');
    }
    
    return false;
  }
};

// Test registration with sample data
export const testRegistration = async () => {
  try {
    console.log('Testing registration with sample data...');
    const result = await authAPI.register(
      'Test User',
      'test@example.com',
      'testpassword123'
    );
    console.log('✅ Registration test successful:', result);
    return result;
  } catch (error) {
    console.error('❌ Registration test failed:', error);
    return null;
  }
};

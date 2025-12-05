// Add this to any component to debug authentication
import AsyncStorage from '@react-native-async-storage/async-storage';

export const checkAuthStatus = async () => {
  try {
    const token = await AsyncStorage.getItem('authToken');
    const user = await AsyncStorage.getItem('user');
    
    console.log('=== AUTH DEBUG ===');
    console.log('Token exists:', !!token);
    console.log('Token length:', token?.length || 0);
    console.log('Token preview:', token ? `${token.substring(0, 20)}...` : 'No token');
    console.log('User exists:', !!user);
    console.log('User data:', user);
    console.log('================');
    
    return { token, user };
  } catch (error) {
    console.error('Error checking auth status:', error);
    return { token: null, user: null };
  }
};

// Test function to verify token is working
export const testAuthToken = async () => {
  const { token } = await checkAuthStatus();
  
  if (!token) {
    console.log('❌ No auth token found. Please login first.');
    return false;
  }
  
  try {
    const response = await fetch('http://192.168.1.6:8000/api/cart/', {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    
    console.log('Token test response status:', response.status);
    if (response.ok) {
      console.log('✅ Auth token is working');
      return true;
    } else {
      console.log('❌ Auth token failed with status:', response.status);
      return false;
    }
  } catch (error) {
    console.error('❌ Token test failed:', error);
    return false;
  }
};

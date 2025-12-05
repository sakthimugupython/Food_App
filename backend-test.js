// BACKEND CONNECTION TEST
// Use this to verify the backend server is accessible

export const testBackendConnection = async () => {
  console.log('🌐 TESTING BACKEND CONNECTION...');
  
  try {
    // Test basic connectivity
    const response = await fetch('http://192.168.1.6:8000/api/auth/login/', {
      method: 'OPTIONS',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    console.log('📊 Backend response status:', response.status);
    console.log('📋 CORS headers:', response.headers.get('access-control-allow-origin'));
    
    if (response.ok || response.status === 405) { // 405 = Method Not Allowed (normal for OPTIONS)
      console.log('✅ Backend server is running and accessible');
      return true;
    } else {
      console.log('❌ Backend server returned error:', response.status);
      return false;
    }
    
  } catch (error) {
    console.log('❌ Cannot connect to backend server');
    console.log('💡 Make sure Django server is running: cd backend && python manage.py runserver');
    console.log('🔧 Error details:', error.message);
    return false;
  }
};

// QUICK TEST FUNCTION
export const runBackendTest = async () => {
  const isRunning = await testBackendConnection();
  
  if (!isRunning) {
    console.log('\n❌ BACKEND SERVER IS NOT RUNNING');
    console.log('🔧 TO FIX:');
    console.log('1. Open terminal');
    console.log('2. cd backend');
    console.log('3. python manage.py runserver');
    console.log('4. Wait for "Starting development server" message');
    return false;
  }
  
  console.log('\n✅ BACKEND SERVER IS RUNNING');
  console.log('🎯 Now you can test authentication');
  return true;
};

console.log('\n📋 HOW TO USE:');
console.log('1. Import: import { runBackendTest } from "./backend-test";');
console.log('2. Call: await runBackendTest();');
console.log('3. Follow instructions if server is not running\n');

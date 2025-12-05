// LOGIN TEST HELPER
// Use this to test login and fix authentication issues

import { authAPI } from './services/api';

export const testLogin = async (email, password) => {
  console.log('🔐 TESTING LOGIN...');
  console.log('Email:', email);
  
  try {
    const result = await authAPI.login(email, password);
    console.log('✅ LOGIN SUCCESSFUL!');
    console.log('User:', result.user);
    console.log('Token received:', !!result.access);
    return result;
  } catch (error) {
    console.log('❌ LOGIN FAILED:', error.detail);
    return null;
  }
};

// QUICK TEST CREDENTIALS (use existing users from database)
export const testCredentials = [
  { email: 'mugu.7533@gmail.com', password: 'password123' },
  { email: 'mugu.8533@gmail.com', password: 'password123' },
];

// HOW TO USE:
// 1. Import: import { testLogin, testCredentials } from './test-login';
// 2. Test: await testLogin(testCredentials[0].email, testCredentials[0].password);
// 3. Check console for results

export const runQuickLoginTest = async () => {
  console.log('🚀 RUNNING QUICK LOGIN TEST...');
  
  for (const cred of testCredentials) {
    console.log(`\n📧 Testing: ${cred.email}`);
    const result = await testLogin(cred.email, cred.password);
    if (result) {
      console.log('🎉 SUCCESS! You can now use the cart');
      return result;
    }
  }
  
  console.log('❌ All login attempts failed');
  console.log('💡 You may need to register a new account');
  return null;
};

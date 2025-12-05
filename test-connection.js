// Add this to any component to test API connection
import { testAPIConnection } from './services/debug-api';

// In your component, add:
useEffect(() => {
  testAPIConnection();
}, []);

// Or call it manually from console:
// testAPIConnection();

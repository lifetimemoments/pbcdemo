import { createClient } from '@libsql/client';

// Debug environment variables
console.log('Database URL:', import.meta.env.VITE_TURSO_DB_URL ? 'SET' : 'NOT SET');
console.log('Auth Token:', import.meta.env.VITE_TURSO_DB_AUTH_TOKEN ? 'SET' : 'NOT SET');

const tursoClient = createClient({
  url: import.meta.env.VITE_TURSO_DB_URL,
  authToken: import.meta.env.VITE_TURSO_DB_AUTH_TOKEN
});

// Test connection on startup
tursoClient.execute('SELECT 1 as test')
  .then(result => console.log('✅ Database connection test successful'))
  .catch(err => console.error('❌ Database connection test failed:', err.message));

export default tursoClient;

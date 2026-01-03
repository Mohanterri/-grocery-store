import React from 'react';
import { 
  GroceryProvider, 
  useGrocery, 
  useStore, 
  useCatalogue 
} from '@grocery-store/sdk';

// App wrapper
export function App() {
  return (
    <GroceryProvider
      config={{
        apiUrl: import.meta.env.VITE_API_URL,
        apiKey: import.meta.env.VITE_API_KEY,
        environment: import.meta.env.VITE_ENVIRONMENT || 'production'
      }}
    >
      <AppContent />
    </GroceryProvider>
  );
}

// Main content
function AppContent() {
  const { isAuthenticated, loading } = useGrocery();

  if (loading) return <div>Loading...</div>;
  if (!isAuthenticated) return <LoginPage />;

  return <Dashboard />;
}

// Login page
function LoginPage() {
  const { login } = useGrocery();
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [error, setError] = React.useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      await login({ email, password });
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="email"
        value={email}
        onChange={e => setEmail(e.target.value)}
        placeholder="Email"
        required
      />
      <input
        type="password"
        value={password}
        onChange={e => setPassword(e.target.value)}
        placeholder="Password"
        required
      />
      {error && <div className="error">{error}</div>}
      <button type="submit">Login</button>
    </form>
  );
}

// Dashboard
function Dashboard() {
  const { company } = useStore();
  const { products } = useCatalogue();

  return (
    <div>
      <h1>{company?.name}</h1>
      <p>Total Products: {products.length}</p>
    </div>
  );
}
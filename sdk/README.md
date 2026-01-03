# 🛒 Grocery Store SDK

JavaScript/TypeScript SDK for integrating with the Grocery Store decentralized system.

## Features

- 🔐 Secure authentication (JWT)
- 🏪 Store management
- 📦 Catalogue & products
- 🛒 Order management
- ☁️ Google Drive integration
- ⚛️ React hooks
- 📘 Full TypeScript support
- 🔒 Environment variables security

## Installation

```bash
npm install @grocery-store/sdk
# or
yarn add @grocery-store/sdk
```

## Quick Start

```tsx
import { GroceryProvider, useGrocery, useStore } from '@grocery-store/sdk';

// 1. Wrap your app
function App() {
  return (
    <GroceryProvider
      config={{
        apiUrl: process.env.VITE_API_URL,
        apiKey: process.env.VITE_API_KEY,
        environment: 'production'
      }}
    >
      <YourApp />
    </GroceryProvider>
  );
}

// 2. Use hooks
function Dashboard() {
  const { isAuthenticated } = useGrocery();
  const { company, loading } = useStore();

  if (!isAuthenticated) return <Login />;
  if (loading) return <Spinner />;

  return <h1>Welcome to {company.name}</h1>;
}
```

## Documentation

Full documentation: [docs.grocery-store.com](https://docs.grocery-store.com)

## Security

⚠️ **NEVER** expose secrets in client-side code!

### Environment Variables

```bash
# ✅ Safe for client (prefix VITE_ or REACT_APP_)
VITE_API_URL=https://api.grocery-store.com
VITE_API_KEY=public_key_xxx

# ❌ Server-only (Netlify env vars)
JWT_SECRET=xxx
GOOGLE_CLIENT_SECRET=xxx
```

## API Reference

### Core

- `GroceryProvider` - Context provider
- `GroceryClient` - Main client class

### Hooks

- `useGrocery()` - Authentication & global state
- `useStore()` - Store/company management
- `useCatalogue()` - Products & catalogue
- `useOrders()` - Order management
- `useGoogleDrive()` - Drive integration

### Types

All TypeScript types are exported:
```tsx
import type { Store, Product, Order, CompanyInfo } from '@grocery-store/sdk';
```

## Examples

See [examples/](./examples) directory for complete usage examples.

## License

MIT

## Support

- Documentation: https://docs.grocery-store.com
- Issues: https://github.com/yourusername/grocery-store-sdk/issues
- Email: support@grocery-store.com
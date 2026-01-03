import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { GroceryClient } from '../client';
import { GroceryConfig } from '../types';

interface GroceryContextValue {
  client: GroceryClient;
  isAuthenticated: boolean;
  storeId: string | null;
  loading: boolean;
}

const GroceryContext = createContext<GroceryContextValue | undefined>(undefined);

export function GroceryProvider({
  config,
  children
}: {
  config: GroceryConfig;
  children: ReactNode;
}) {
  const [client] = useState(() => new GroceryClient(config));
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [storeId, setStoreId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check authentication on mount
    const token = client.getToken();
    const savedStoreId = localStorage.getItem('grocery_store_id');
    
    setIsAuthenticated(!!token);
    setStoreId(savedStoreId);
    setLoading(false);
  }, [client]);

  return (
    <GroceryContext.Provider value={{ client, isAuthenticated, storeId, loading }}>
      {children}
    </GroceryContext.Provider>
  );
}

export function useGroceryContext() {
  const context = useContext(GroceryContext);
  if (!context) {
    throw new Error('useGroceryContext must be used within GroceryProvider');
  }
  return context;
}
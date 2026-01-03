import { useState, useEffect } from 'react';
import { useGroceryContext } from '../provider/GroceryProvider';
import { CompanyInfo } from '../types';

export function useStore(storeId?: string) {
  const { client, storeId: contextStoreId } = useGroceryContext();
  const activeStoreId = storeId || contextStoreId;

  const [company, setCompany] = useState<CompanyInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (activeStoreId) {
      fetchCompany();
    }
  }, [activeStoreId]);

  const fetchCompany = async () => {
    if (!activeStoreId) return;

    setLoading(true);
    setError(null);

    try {
      const data = await client.getCompany(activeStoreId);
      setCompany(data);
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const updateCompany = async (data: Partial<CompanyInfo>) => {
    if (!activeStoreId) return;

    setLoading(true);
    setError(null);

    try {
      const updated = await client.updateCompany(activeStoreId, data);
      setCompany(updated);
      return updated;
    } catch (err) {
      setError(err as Error);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    company,
    loading,
    error,
    refetch: fetchCompany,
    updateCompany
  };
}
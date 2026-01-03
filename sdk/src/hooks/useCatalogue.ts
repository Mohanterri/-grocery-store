import { useState, useEffect } from 'react';
import { useGroceryContext } from '../provider/GroceryProvider';
import { Catalogue, Product } from '../types';

export function useCatalogue(storeId?: string) {
  const { client, storeId: contextStoreId } = useGroceryContext();
  const activeStoreId = storeId || contextStoreId;

  const [catalogue, setCatalogue] = useState<Catalogue | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (activeStoreId) {
      fetchCatalogue();
    }
  }, [activeStoreId]);

  const fetchCatalogue = async () => {
    if (!activeStoreId) return;

    setLoading(true);
    setError(null);

    try {
      const data = await client.getCatalogue(activeStoreId);
      setCatalogue(data);
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const addProduct = async (product: Omit<Product, 'id'>) => {
    if (!activeStoreId) return;

    setLoading(true);
    setError(null);

    try {
      const updated = await client.addProduct(activeStoreId, product);
      setCatalogue(updated);
      return updated;
    } catch (err) {
      setError(err as Error);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateCatalogue = async (newCatalogue: Catalogue) => {
    if (!activeStoreId) return;

    setLoading(true);
    setError(null);

    try {
      const updated = await client.updateCatalogue(activeStoreId, newCatalogue);
      setCatalogue(updated);
      return updated;
    } catch (err) {
      setError(err as Error);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    catalogue,
    products: catalogue?.products || [],
    loading,
    error,
    refetch: fetchCatalogue,
    addProduct,
    updateCatalogue
  };
}
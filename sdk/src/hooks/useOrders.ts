import { useState, useEffect } from 'react';
import { useGroceryContext } from '../provider/GroceryProvider';
import { Order } from '../types';

export function useOrders(storeId?: string) {
  const { client, storeId: contextStoreId } = useGroceryContext();
  const activeStoreId = storeId || contextStoreId;

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (activeStoreId) {
      fetchOrders();
    }
  }, [activeStoreId]);

  const fetchOrders = async () => {
    if (!activeStoreId) return;

    setLoading(true);
    setError(null);

    try {
      const data = await client.getOrders(activeStoreId);
      setOrders(data);
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const createOrder = async (order: Omit<Order, 'orderId' | 'status' | 'createdAt'>) => {
    if (!activeStoreId) return;

    setLoading(true);
    setError(null);

    try {
      const newOrder = await client.createOrder(activeStoreId, order);
      setOrders(prev => [newOrder, ...prev]);
      return newOrder;
    } catch (err) {
      setError(err as Error);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    orders,
    loading,
    error,
    refetch: fetchOrders,
    createOrder
  };
}
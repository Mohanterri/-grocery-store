import { useState, useEffect } from 'react';
import { useGroceryContext } from '../provider/GroceryProvider';
import { DriveStatus } from '../types';

export function useGoogleDrive(storeId?: string) {
  const { client, storeId: contextStoreId } = useGroceryContext();
  const activeStoreId = storeId || contextStoreId;

  const [status, setStatus] = useState<DriveStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (activeStoreId) {
      fetchStatus();
    }
  }, [activeStoreId]);

  const fetchStatus = async () => {
    if (!activeStoreId) return;

    setLoading(true);
    setError(null);

    try {
      const data = await client.getDriveStatus(activeStoreId);
      setStatus(data);
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const connect = () => {
    if (!activeStoreId) return;
    
    const authUrl = client.getGoogleAuthUrl(activeStoreId);
    window.location.href = authUrl;
  };

  const syncFrom = async () => {
    if (!activeStoreId) return;

    setLoading(true);
    setError(null);

    try {
      const data = await client.syncFromDrive(activeStoreId);
      return data;
    } catch (err) {
      setError(err as Error);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const syncTo = async (data: any) => {
    if (!activeStoreId) return;

    setLoading(true);
    setError(null);

    try {
      await client.syncToDrive(activeStoreId, data);
      await fetchStatus(); // Refresh status
    } catch (err) {
      setError(err as Error);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const disconnect = async () => {
    if (!activeStoreId) return;

    setLoading(true);
    setError(null);

    try {
      await client.disconnectDrive(activeStoreId);
      await fetchStatus(); // Refresh status
    } catch (err) {
      setError(err as Error);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    status,
    isConnected: status?.connected || false,
    loading,
    error,
    connect,
    syncFrom,
    syncTo,
    disconnect,
    refetch: fetchStatus
  };
}
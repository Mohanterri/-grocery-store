import { useGroceryContext } from '../provider/GroceryProvider';

export function useGrocery() {
  const { client, isAuthenticated, storeId, loading } = useGroceryContext();

  return {
    client,
    isAuthenticated,
    storeId,
    loading,
    login: client.login.bind(client),
    logout: client.logout.bind(client),
    register: client.register.bind(client)
  };
}

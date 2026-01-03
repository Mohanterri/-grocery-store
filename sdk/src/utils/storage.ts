const TOKEN_KEY = 'grocery_auth_token';
const REFRESH_TOKEN_KEY = 'grocery_refresh_token';
const STORE_ID_KEY = 'grocery_store_id';

export class SecureStorage {
  private static encrypt(data: string): string {
    // Simple obfuscation (use crypto in production)
    return btoa(encodeURIComponent(data));
  }

  private static decrypt(data: string): string {
    try {
      return decodeURIComponent(atob(data));
    } catch {
      return '';
    }
  }

  static setToken(token: string): void {
    const encrypted = this.encrypt(token);
    localStorage.setItem(TOKEN_KEY, encrypted);
  }

  static getToken(): string | null {
    const encrypted = localStorage.getItem(TOKEN_KEY);
    if (!encrypted) return null;
    return this.decrypt(encrypted);
  }

  static setRefreshToken(token: string): void {
    const encrypted = this.encrypt(token);
    sessionStorage.setItem(REFRESH_TOKEN_KEY, encrypted); // Session only
  }

  static getRefreshToken(): string | null {
    const encrypted = sessionStorage.getItem(REFRESH_TOKEN_KEY);
    if (!encrypted) return null;
    return this.decrypt(encrypted);
  }

  static setStoreId(storeId: string): void {
    localStorage.setItem(STORE_ID_KEY, storeId);
  }

  static getStoreId(): string | null {
    return localStorage.getItem(STORE_ID_KEY);
  }

  static clear(): void {
    localStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(STORE_ID_KEY);
  }
}
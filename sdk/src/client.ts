import { SecureStorage } from './utils/storage';
import {
  GroceryConfig,
  AuthTokens,
  Store,
  CompanyInfo,
  Catalogue,
  Product,
  Order,
  DriveStatus,
  ApiResponse
} from './types';
import {
  GroceryError,
  AuthenticationError,
  NetworkError,
  ValidationError
} from './utils/errors';

export class GroceryClient {
  private config: Required<GroceryConfig>;
  private token: string | null = null;

  constructor(config: GroceryConfig) {
    this.config = {
      apiUrl: config.apiUrl,
      apiKey: config.apiKey || '',
      environment: config.environment || 'production',
      timeout: config.timeout || 30000,
      retryAttempts: config.retryAttempts || 3
    };

    // Load token from storage
    this.token = SecureStorage.getToken();
  }

  // ============================================
  // Private Methods
  // ============================================

  private async request<T>(
    endpoint: string,
    options: RequestInit = {},
    retries: number = 0
  ): Promise<T> {
    const url = `${this.config.apiUrl}${endpoint}`;
    
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers
    };

    // Add auth token if available
    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    // Add API key if available
    if (this.config.apiKey) {
      headers['X-API-Key'] = this.config.apiKey;
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.config.timeout);

      const response = await fetch(url, {
        ...options,
        headers,
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      // Handle HTTP errors
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        
        if (response.status === 401) {
          SecureStorage.clear();
          this.token = null;
          throw new AuthenticationError(errorData.error || 'Unauthorized');
        }

        throw new GroceryError(
          errorData.error || 'Request failed',
          'API_ERROR',
          response.status,
          errorData
        );
      }

      return await response.json();

    } catch (error) {
      // Retry logic
      if (retries < this.config.retryAttempts) {
        await this.delay(1000 * (retries + 1));
        return this.request<T>(endpoint, options, retries + 1);
      }

      if (error instanceof GroceryError) {
        throw error;
      }

      if (error.name === 'AbortError') {
        throw new NetworkError('Request timeout');
      }

      throw new NetworkError('Network request failed');
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private validateEmail(email: string): boolean {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  }

  // ============================================
  // Authentication
  // ============================================

  async register(data: {
    userId: string;
    companyInfo: CompanyInfo;
    googleDriveUrl: string;
    catalogue?: Catalogue;
  }): Promise<{
    storeId: string;
    cloudflareUrl: string;
    metaCatalogueId: string;
    tokens: AuthTokens;
  }> {
    if (!this.validateEmail(data.companyInfo.email)) {
      throw new ValidationError('Invalid email address');
    }

    const response = await this.request<ApiResponse>('/api/register', {
      method: 'POST',
      body: JSON.stringify(data)
    });

    if (response.success && response.data) {
      // Store tokens
      SecureStorage.setToken(response.data.tokens.public);
      SecureStorage.setStoreId(response.data.storeId);
      this.token = response.data.tokens.public;

      return response.data;
    }

    throw new GroceryError('Registration failed', 'REGISTER_ERROR');
  }

  async login(credentials: {
    email: string;
    password: string;
    deviceId?: string;
  }): Promise<AuthTokens> {
    const response = await this.request<ApiResponse>('/api/login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    });

    if (response.success && response.data) {
      SecureStorage.setToken(response.data.token);
      this.token = response.data.token;

      if (response.data.user?.stores?.[0]?.id) {
        SecureStorage.setStoreId(response.data.user.stores[0].id);
      }

      return response.data;
    }

    throw new AuthenticationError('Login failed');
  }

  logout(): void {
    SecureStorage.clear();
    this.token = null;
  }

  isAuthenticated(): boolean {
    return !!this.token;
  }

  getToken(): string | null {
    return this.token;
  }

  // ============================================
  // Company Management
  // ============================================

  async getCompany(storeId: string): Promise<CompanyInfo> {
    const response = await this.request<ApiResponse>(`/api/company/${storeId}`);
    
    if (response.success && response.data) {
      return response.data.company;
    }

    throw new GroceryError('Failed to fetch company info', 'FETCH_ERROR');
  }

  async updateCompany(storeId: string, data: Partial<CompanyInfo>): Promise<CompanyInfo> {
    const response = await this.request<ApiResponse>(`/api/company/${storeId}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });

    if (response.success && response.data) {
      return response.data.company;
    }

    throw new GroceryError('Failed to update company info', 'UPDATE_ERROR');
  }

  // ============================================
  // Catalogue Management
  // ============================================

  async getCatalogue(storeId: string): Promise<Catalogue> {
    const response = await this.request<ApiResponse>(`/api/catalogue/${storeId}`);
    
    if (response.success && response.data) {
      return response.data.catalogue;
    }

    throw new GroceryError('Failed to fetch catalogue', 'FETCH_ERROR');
  }

  async addProduct(storeId: string, product: Omit<Product, 'id'>): Promise<Catalogue> {
    const response = await this.request<ApiResponse>(`/api/catalogue/${storeId}`, {
      method: 'POST',
      body: JSON.stringify(product)
    });

    if (response.success && response.data) {
      return response.data.catalogue;
    }

    throw new GroceryError('Failed to add product', 'CREATE_ERROR');
  }

  async updateCatalogue(storeId: string, catalogue: Catalogue): Promise<Catalogue> {
    const response = await this.request<ApiResponse>(`/api/catalogue/${storeId}`, {
      method: 'PUT',
      body: JSON.stringify(catalogue)
    });

    if (response.success && response.data) {
      return response.data.catalogue;
    }

    throw new GroceryError('Failed to update catalogue', 'UPDATE_ERROR');
  }

  // ============================================
  // Order Management
  // ============================================

  async createOrder(storeId: string, order: Omit<Order, 'orderId' | 'status' | 'createdAt'>): Promise<Order> {
    const response = await this.request<ApiResponse>(`/api/command/${storeId}`, {
      method: 'POST',
      body: JSON.stringify(order)
    });

    if (response.success && response.data) {
      return response.data;
    }

    throw new GroceryError('Failed to create order', 'CREATE_ERROR');
  }

  async getOrders(storeId: string): Promise<Order[]> {
    const response = await this.request<ApiResponse>(`/api/command/${storeId}`);
    
    if (response.success && response.data) {
      return response.data.commands;
    }

    throw new GroceryError('Failed to fetch orders', 'FETCH_ERROR');
  }

  // ============================================
  // Google Drive Integration
  // ============================================

  getGoogleAuthUrl(storeId: string, deviceId: string = 'web'): string {
    const userId = 'current_user'; // Get from auth context
    const params = new URLSearchParams({
      device_id: deviceId,
      store_id: storeId,
      user_id: userId
    });
    return `${this.config.apiUrl}/oauth/google/start?${params.toString()}`;
  }

  async getDriveStatus(storeId: string): Promise<DriveStatus> {
    const response = await this.request<ApiResponse>(`/api/drive/status/${storeId}`);
    
    if (response.success && response.data) {
      return response.data;
    }

    throw new GroceryError('Failed to fetch Drive status', 'FETCH_ERROR');
  }

  async syncFromDrive(storeId: string): Promise<any> {
    const response = await this.request<ApiResponse>(`/api/drive/sync/${storeId}`);
    
    if (response.success && response.data) {
      return response.data.data;
    }

    throw new GroceryError('Failed to sync from Drive', 'SYNC_ERROR');
  }

  async syncToDrive(storeId: string, data: any): Promise<void> {
    const response = await this.request<ApiResponse>(`/api/drive/sync/${storeId}`, {
      method: 'POST',
      body: JSON.stringify({ data })
    });

    if (!response.success) {
      throw new GroceryError('Failed to sync to Drive', 'SYNC_ERROR');
    }
  }

  async disconnectDrive(storeId: string): Promise<void> {
    const response = await this.request<ApiResponse>(`/api/drive/disconnect/${storeId}`, {
      method: 'POST'
    });

    if (!response.success) {
      throw new GroceryError('Failed to disconnect Drive', 'DISCONNECT_ERROR');
    }
  }

  // ============================================
  // Device Management
  // ============================================

  async sendHeartbeat(storeId: string, deviceId: string, metrics: any, isPrimary: boolean): Promise<void> {
    await this.request('/api/device/heartbeat', {
      method: 'POST',
      body: JSON.stringify({ storeId, deviceId, metrics, isPrimary })
    });
  }

  async triggerElection(storeId: string): Promise<any> {
    const response = await this.request<ApiResponse>('/api/device/election', {
      method: 'POST',
      body: JSON.stringify({ storeId })
    });

    if (response.success) {
      return response.data;
    }

    throw new GroceryError('Election failed', 'ELECTION_ERROR');
  }

  // ============================================
  // Monitoring
  // ============================================

  async getHealth(storeId: string): Promise<any> {
    const response = await this.request<ApiResponse>(`/api/health/${storeId}`);
    
    if (response.success && response.data) {
      return response.data.health;
    }

    throw new GroceryError('Failed to fetch health', 'FETCH_ERROR');
  }

  async getLogs(storeId: string, page: number = 1, limit: number = 50): Promise<any> {
    const response = await this.request<ApiResponse>(
      `/api/logs/${storeId}?page=${page}&limit=${limit}`
    );
    
    if (response.success && response.data) {
      return response.data;
    }

    throw new GroceryError('Failed to fetch logs', 'FETCH_ERROR');
  }
}

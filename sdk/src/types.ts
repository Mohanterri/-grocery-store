export interface GroceryConfig {
  apiUrl: string;
  apiKey?: string; // Public API key (safe for client)
  environment?: 'development' | 'production';
  timeout?: number;
  retryAttempts?: number;
}

export interface AuthTokens {
  token: string;
  tokenType: 'PUBLIC' | 'INTERNAL';
  expiresIn: number;
  refreshToken?: string;
}

export interface CompanyInfo {
  name: string;
  address: string;
  phone: string;
  email: string;
  visibility?: 'public' | 'private';
}

export interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  discount?: number;
  visible: boolean;
  imageUrl?: string;
  description?: string;
}

export interface Catalogue {
  products: Product[];
  csvUrl?: string;
  lastGeneratedAt?: string;
}

export interface Customer {
  name: string;
  phone: string;
  email?: string;
  address: string;
}

export interface OrderItem {
  productId: string;
  quantity: number;
  price: number;
  name?: string;
}

export interface Order {
  orderId: string;
  storeId: string;
  customer: Customer;
  items: OrderItem[];
  total: number;
  status: 'pending' | 'delivered' | 'cancelled' | 'processing';
  createdAt: string;
  deliveredAt?: string;
}

export interface Store {
  id: string;
  userId: string;
  companyInfo: CompanyInfo;
  cloudflareUrl: string;
  metaCatalogueId: string;
  status: 'online' | 'offline';
  primaryDeviceId?: string;
  googleDriveConnected: boolean;
  lastSyncAt?: string;
  createdAt: string;
}

export interface DriveStatus {
  connected: boolean;
  fileId?: string;
  fileName?: string;
  lastSync?: string;
  connectedAt?: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

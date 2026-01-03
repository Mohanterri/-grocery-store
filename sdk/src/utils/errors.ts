export class GroceryError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode?: number,
    public details?: any
  ) {
    super(message);
    this.name = 'GroceryError';
  }
}

export class AuthenticationError extends GroceryError {
  constructor(message: string = 'Authentication failed') {
    super(message, 'AUTH_ERROR', 401);
  }
}

export class NetworkError extends GroceryError {
  constructor(message: string = 'Network request failed') {
    super(message, 'NETWORK_ERROR');
  }
}

export class ValidationError extends GroceryError {
  constructor(message: string, details?: any) {
    super(message, 'VALIDATION_ERROR', 400, details);
  }
}
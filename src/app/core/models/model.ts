// models/user.model.ts
export interface User {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'ADMIN' | 'USER';
  enabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  user: User;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role?: 'ADMIN' | 'USER';
}

export interface UpdateUserRequest {
  email?: string;
  firstName?: string;
  lastName?: string;
  role?: 'ADMIN' | 'USER';
  enabled?: boolean;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

// models/contact.model.ts
export interface Contact {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  company: string;
  category: string;
  notes: string;
  ownerId: number;
  ownerUsername: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateContactRequest {
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  address?: string;
  company?: string;
  category?: string;
  notes?: string;
}

// models/audit.model.ts
export interface AuditLog {
  id: number;
  action: string;
  entityType: string;
  entityId: number;
  entityName: string;
  username?: string;
  userId: number;
  ipAddress: string;
  userAgent: string;
  details: string;
  status: 'SUCCESS' | 'FAILURE' | 'WARNING';
  createdAt: string;
}

// models/page.model.ts
export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
}

// models/api-error.model.ts
export interface ApiError {
  status: number;
  message: string;
  timestamp: string;
  errors?: { [key: string]: string };
}

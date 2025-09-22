import { User } from 'firebase/auth';

export interface SignUpData {
  email: string;
  password: string;
}

export interface SignInData {
  email: string;
  password: string;
}

export interface AuthUser {
  uid: string;
  email: string | null;
  emailVerified: boolean;
}

export interface AuthSuccessResult {
  success: true;
  user: AuthUser;
}

export interface AuthErrorResult {
  success: false;
  code: string;
  message: string;
}

export type AuthResult = AuthSuccessResult | AuthErrorResult;

export interface SignOutSuccessResult {
  success: true;
}

export type SignOutResult = SignOutSuccessResult | AuthErrorResult;

export type CurrentUser = AuthUser | null;

export type AuthStateCallback = (user: CurrentUser) => void;

export interface AuthObserver {
  unsubscribe: () => void;
}

// Custom error type for validation errors
export interface ValidationError {
  code: string;
  message: string;
}

// Mock types for testing
export interface MockAuth {
  currentUser: User | null;
}

export interface MockUserCredential {
  user: User;
  providerId: string;
  operationType: 'signIn' | 'link' | 'reauthenticate';
}
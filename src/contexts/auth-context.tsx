"use client";

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import {
  signUpUser,
  signInUser,
  signOutUser,
  getCurrentUser,
  observeAuthState
} from '@/services/auth';
import {
  AuthResult,
  SignUpData,
  SignInData,
  SignOutResult,
  CurrentUser,
  AuthObserver
} from '@/types/auth';

interface AuthContextType {
  user: CurrentUser;
  loading: boolean;
  signUp: (data: SignUpData) => Promise<AuthResult>;
  signIn: (data: SignInData) => Promise<AuthResult>;
  signOut: () => Promise<SignOutResult>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<CurrentUser>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Set initial user state
    const currentUser = getCurrentUser();
    setUser(currentUser);
    setLoading(false);

    // Set up auth state observer
    const observer: AuthObserver = observeAuthState((user: CurrentUser) => {
      setUser(user);
      setLoading(false);
    });

    // Cleanup subscription on unmount
    return () => observer.unsubscribe();
  }, []);

  const handleSignUp = async (data: SignUpData): Promise<AuthResult> => {
    try {
      const result = await signUpUser(data);
      if (result.success) {
        setUser(result.user);
      }
      return result;
    } catch (error) {
      console.error('Sign up error:', error);
      return {
        success: false,
        code: 'auth/unknown',
        message: 'An unexpected error occurred during sign up'
      };
    }
  };

  const handleSignIn = async (data: SignInData): Promise<AuthResult> => {
    try {
      const result = await signInUser(data);
      if (result.success) {
        setUser(result.user);
      }
      return result;
    } catch (error) {
      console.error('Sign in error:', error);
      return {
        success: false,
        code: 'auth/unknown',
        message: 'An unexpected error occurred during sign in'
      };
    }
  };

  const handleSignOut = async (): Promise<SignOutResult> => {
    try {
      const result = await signOutUser();
      if (result.success) {
        setUser(null);
      }
      return result;
    } catch (error) {
      console.error('Sign out error:', error);
      return {
        success: false,
        code: 'auth/unknown',
        message: 'An unexpected error occurred during sign out'
      };
    }
  };

  const value: AuthContextType = {
    user,
    loading,
    signUp: handleSignUp,
    signIn: handleSignIn,
    signOut: handleSignOut,
    isAuthenticated: !!user
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
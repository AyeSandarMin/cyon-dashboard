import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User,
  UserCredential,
  AuthError as FirebaseAuthError
} from 'firebase/auth';
import { auth } from '../firebase-config';
import { 
  SignUpData, 
  SignInData, 
  AuthResult, 
  AuthUser, 
  SignOutResult, 
  CurrentUser,
  AuthStateCallback,
  AuthObserver,
  ValidationError
} from '../types/auth';

// Email validation regex
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Helper function to convert Firebase User to our AuthUser type
const mapFirebaseUser = (firebaseUser: User): AuthUser => {
  return {
    uid: firebaseUser.uid,
    email: firebaseUser.email,
    emailVerified: firebaseUser.emailVerified
  };
};

// Helper function to handle Firebase auth errors
const handleAuthError = (error: unknown): AuthResult => {
  if (isFirebaseAuthError(error)) {
    return {
      success: false,
      code: error.code,
      message: error.message
    };
  }
  
  if (isValidationError(error)) {
    return {
      success: false,
      code: error.code,
      message: error.message
    };
  }

  if (error instanceof Error) {
    return {
      success: false,
      code: 'auth/unknown',
      message: error.message
    };
  }

  return {
    success: false,
    code: 'auth/unknown',
    message: 'An unknown error occurred'
  };
};

// Type guards
const isFirebaseAuthError = (error: unknown): error is FirebaseAuthError => {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    'message' in error &&
    typeof (error as FirebaseAuthError).code === 'string' &&
    typeof (error as FirebaseAuthError).message === 'string'
  );
};

const isValidationError = (error: unknown): error is ValidationError => {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    'message' in error &&
    typeof (error as ValidationError).code === 'string' &&
    typeof (error as ValidationError).message === 'string'
  );
};

// Validation functions
const validateEmail = (email: string): void => {
  if (!EMAIL_REGEX.test(email)) {
    throw { 
      code: 'auth/invalid-email', 
      message: 'Invalid email format' 
    } as ValidationError;
  }
};

const validatePassword = (password: string): void => {
  if (password.length < 6) {
    throw { 
      code: 'auth/invalid-password', 
      message: 'Password must be at least 6 characters' 
    } as ValidationError;
  }
};

export const signUpUser = async (signUpData: SignUpData): Promise<AuthResult> => {
  try {
    // Client-side validation
    validateEmail(signUpData.email);
    validatePassword(signUpData.password);

    const userCredential: UserCredential = await createUserWithEmailAndPassword(
      auth,
      signUpData.email,
      signUpData.password
    );

    return {
      success: true,
      user: mapFirebaseUser(userCredential.user)
    };
  } catch (error: unknown) {
    return handleAuthError(error);
  }
};

export const signInUser = async (signInData: SignInData): Promise<AuthResult> => {
  try {
    // Client-side validation
    validateEmail(signInData.email);

    const userCredential: UserCredential = await signInWithEmailAndPassword(
      auth,
      signInData.email,
      signInData.password
    );

    return {
      success: true,
      user: mapFirebaseUser(userCredential.user)
    };
  } catch (error: unknown) {
    return handleAuthError(error);
  }
};

export const signOutUser = async (): Promise<SignOutResult> => {
  try {
    await signOut(auth);
    return { success: true };
  } catch (error: unknown) {
    return handleAuthError(error);
  }
};

export const getCurrentUser = (): CurrentUser => {
  if (!auth.currentUser) {
    return null;
  }
  
  return mapFirebaseUser(auth.currentUser);
};

export const observeAuthState = (callback: AuthStateCallback): AuthObserver => {
  const unsubscribe = onAuthStateChanged(auth, (firebaseUser: User | null) => {
    const user = firebaseUser ? mapFirebaseUser(firebaseUser) : null;
    callback(user);
  });

  return { unsubscribe };
};
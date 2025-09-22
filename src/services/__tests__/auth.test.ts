import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User,
  UserCredential,
  AuthError as FirebaseAuthError,
  Unsubscribe,
  NextOrObserver
} from 'firebase/auth';
import { auth } from '../../firebase-config';
import { SignUpData, SignInData, MockAuth } from '../../types/auth';
import { 
  signUpUser, 
  signInUser, 
  signOutUser,
  getCurrentUser,
  observeAuthState
} from '../auth';

// Properly typed mocks
jest.mock('firebase/auth');
jest.mock('../../firebase-config', () => ({
  auth: {
    currentUser: null,
  } as MockAuth,
}));

const mockSignInWithEmailAndPassword = signInWithEmailAndPassword as jest.MockedFunction<typeof signInWithEmailAndPassword>;
const mockCreateUserWithEmailAndPassword = createUserWithEmailAndPassword as jest.MockedFunction<typeof createUserWithEmailAndPassword>;
const mockSignOut = signOut as jest.MockedFunction<typeof signOut>;
const mockOnAuthStateChanged = onAuthStateChanged as jest.MockedFunction<typeof onAuthStateChanged>;

describe('Authentication Service', () => {
  const mockUser: User = {
    uid: 'test-uid-123',
    email: 'test@example.com',
    emailVerified: true,
    displayName: null,
    photoURL: null,
    phoneNumber: null,
    providerId: 'firebase',
    isAnonymous: false,
    tenantId: null,
    refreshToken: 'mock-refresh-token',
    providerData: [],
    metadata: {
      creationTime: '2023-01-01',
      lastSignInTime: '2023-01-01'
    },
    delete: jest.fn().mockResolvedValue(void 0),
    getIdToken: jest.fn().mockResolvedValue('mock-token'),
    getIdTokenResult: jest.fn().mockResolvedValue({
      token: 'mock-token',
      expirationTime: '2023-12-31',
      authTime: '2023-01-01',
      issuedAtTime: '2023-01-01',
      signInProvider: 'password',
      signInSecondFactor: null,
      claims: {}
    }),
    reload: jest.fn().mockResolvedValue(void 0),
    toJSON: jest.fn().mockReturnValue({
      uid: 'test-uid-123',
      email: 'test@example.com',
      emailVerified: true
    })
  };

  const mockUserCredential: UserCredential = {
    user: mockUser,
    providerId: 'firebase',
    operationType: 'signIn',
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (auth as MockAuth).currentUser = null;
  });

  describe('signUpUser', () => {
    const signUpData: SignUpData = {
      email: 'newuser@example.com',
      password: 'password123',
    };

    it('should successfully create a new user and return success response', async () => {
      // Arrange
      mockCreateUserWithEmailAndPassword.mockResolvedValue(mockUserCredential);

      // Act
      const result = await signUpUser(signUpData);

      // Assert
      expect(mockCreateUserWithEmailAndPassword).toHaveBeenCalledWith(
        auth, 
        signUpData.email, 
        signUpData.password
      );
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.user.uid).toBe('test-uid-123');
        expect(result.user.email).toBe('test@example.com');
        expect(result.user.emailVerified).toBe(true);
      }
    });

    it('should return error response for weak password', async () => {
      // Act - client-side validation should catch this
      const result = await signUpUser({ ...signUpData, password: 'weak' });

      // Assert
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.code).toBe('auth/invalid-password');
        expect(result.message).toBe('Password must be at least 6 characters');
      }
      expect(mockCreateUserWithEmailAndPassword).not.toHaveBeenCalled();
    });

    it('should return Firebase error response for weak password when validation passes', async () => {
      // Arrange
      const authError: FirebaseAuthError = {
        code: 'auth/weak-password',
        message: 'The password is too weak.',
        name: 'FirebaseError',
        customData: { appName: 'cyon-dashboard-portfolio' },
      } as FirebaseAuthError;
      mockCreateUserWithEmailAndPassword.mockRejectedValue(authError);

      // Act - use a password that passes client validation but Firebase rejects
      const result = await signUpUser({ ...signUpData, password: 'simple' });

      // Assert
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.code).toBe('auth/weak-password');
        expect(result.message).toBe('The password is too weak.');
      }
    });

    it('should return error response for email already in use', async () => {
      // Arrange
      const authError: FirebaseAuthError = {
        code: 'auth/email-already-in-use',
        message: 'The email address is already in use by another account.',
        name: 'FirebaseError',
        customData: { appName: 'cyon-dashboard-portfolio' },
      } as FirebaseAuthError;
      mockCreateUserWithEmailAndPassword.mockRejectedValue(authError);

      // Act
      const result = await signUpUser(signUpData);

      // Assert
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.code).toBe('auth/email-already-in-use');
        expect(result.message).toBe('The email address is already in use by another account.');
      }
    });

    it('should return error response for invalid email format', async () => {
      // Act - client-side validation should catch this
      const result = await signUpUser({ ...signUpData, email: 'invalid-email' });

      // Assert
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.code).toBe('auth/invalid-email');
        expect(result.message).toBe('Invalid email format');
      }
      expect(mockCreateUserWithEmailAndPassword).not.toHaveBeenCalled();
    });

    it('should return Firebase error response for invalid email when validation passes', async () => {
      // Arrange
      const authError: FirebaseAuthError = {
        code: 'auth/invalid-email',
        message: 'The email address is badly formatted.',
        name: 'FirebaseError',
        customData: { appName: 'cyon-dashboard-portfolio' },
      } as FirebaseAuthError;
      mockCreateUserWithEmailAndPassword.mockRejectedValue(authError);

      // Act - use an email that passes basic client validation but Firebase rejects
      const result = await signUpUser({ ...signUpData, email: 'valid@format.but.firebase.rejects' });

      // Assert
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.code).toBe('auth/invalid-email');
        expect(result.message).toBe('The email address is badly formatted.');
      }
    });

    it('should validate email format before making Firebase call', async () => {
      // Act
      const result = await signUpUser({ ...signUpData, email: 'invalid-email' });

      // Assert
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.code).toBe('auth/invalid-email');
        expect(result.message).toBe('Invalid email format');
      }
      expect(mockCreateUserWithEmailAndPassword).not.toHaveBeenCalled();
    });

    it('should validate password length before making Firebase call', async () => {
      // Act
      const result = await signUpUser({ ...signUpData, password: '123' });

      // Assert
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.code).toBe('auth/invalid-password');
        expect(result.message).toBe('Password must be at least 6 characters');
      }
      expect(mockCreateUserWithEmailAndPassword).not.toHaveBeenCalled();
    });
  });

  describe('signInUser', () => {
    const signInData: SignInData = {
      email: 'user@example.com',
      password: 'password123',
    };

    it('should successfully sign in user and return success response', async () => {
      // Arrange
      mockSignInWithEmailAndPassword.mockResolvedValue(mockUserCredential);

      // Act
      const result = await signInUser(signInData);

      // Assert
      expect(mockSignInWithEmailAndPassword).toHaveBeenCalledWith(
        auth, 
        signInData.email, 
        signInData.password
      );
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.user.uid).toBe('test-uid-123');
        expect(result.user.email).toBe('test@example.com');
        expect(result.user.emailVerified).toBe(true);
      }
    });

    it('should return error response for user not found', async () => {
      // Arrange
      const authError: FirebaseAuthError = {
        code: 'auth/user-not-found',
        message: 'There is no user record corresponding to this identifier.',
        name: 'FirebaseError',
        customData: { appName: 'cyon-dashboard-portfolio' },
      } as FirebaseAuthError;
      mockSignInWithEmailAndPassword.mockRejectedValue(authError);

      // Act
      const result = await signInUser({ ...signInData, email: 'nonexistent@example.com' });

      // Assert
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.code).toBe('auth/user-not-found');
        expect(result.message).toBe('There is no user record corresponding to this identifier.');
      }
    });

    it('should return error response for wrong password', async () => {
      // Arrange
      const authError: FirebaseAuthError = {
        code: 'auth/wrong-password',
        message: 'The password is invalid or the user does not have a password.',
        name: 'FirebaseError',
        customData: { appName: 'cyon-dashboard-portfolio' },
      } as FirebaseAuthError;
      mockSignInWithEmailAndPassword.mockRejectedValue(authError);

      // Act
      const result = await signInUser({ ...signInData, password: 'wrongpassword' });

      // Assert
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.code).toBe('auth/wrong-password');
        expect(result.message).toBe('The password is invalid or the user does not have a password.');
      }
    });

    it('should return error response for invalid email format', async () => {
      // Act - client-side validation should catch this
      const result = await signInUser({ ...signInData, email: 'invalid-email' });

      // Assert
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.code).toBe('auth/invalid-email');
        expect(result.message).toBe('Invalid email format');
      }
      expect(mockSignInWithEmailAndPassword).not.toHaveBeenCalled();
    });

    it('should return error response for too many requests', async () => {
      // Arrange
      const authError: FirebaseAuthError = {
        code: 'auth/too-many-requests',
        message: 'Too many unsuccessful sign-in attempts. Try again later.',
        name: 'FirebaseError',
        customData: { appName: 'cyon-dashboard-portfolio' },
      } as FirebaseAuthError;
      mockSignInWithEmailAndPassword.mockRejectedValue(authError);

      // Act
      const result = await signInUser(signInData);

      // Assert
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.code).toBe('auth/too-many-requests');
        expect(result.message).toBe('Too many unsuccessful sign-in attempts. Try again later.');
      }
    });

    it('should validate email format before making Firebase call', async () => {
      // Act
      const result = await signInUser({ ...signInData, email: 'invalid-email' });

      // Assert
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.code).toBe('auth/invalid-email');
        expect(result.message).toBe('Invalid email format');
      }
      expect(mockSignInWithEmailAndPassword).not.toHaveBeenCalled();
    });
  });

  describe('signOutUser', () => {
    it('should successfully sign out user', async () => {
      // Arrange
      mockSignOut.mockResolvedValue();

      // Act
      const result = await signOutUser();

      // Assert
      expect(mockSignOut).toHaveBeenCalledWith(auth);
      expect(result.success).toBe(true);
    });

    it('should return error response when sign out fails', async () => {
      // Arrange
      const authError: FirebaseAuthError = {
        code: 'auth/network-request-failed',
        message: 'A network error has occurred.',
        name: 'FirebaseError',
        customData: { appName: 'cyon-dashboard-portfolio' },
      } as FirebaseAuthError;
      mockSignOut.mockRejectedValue(authError);

      // Act
      const result = await signOutUser();

      // Assert
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.code).toBe('auth/network-request-failed');
        expect(result.message).toBe('A network error has occurred.');
      }
    });
  });

  describe('getCurrentUser', () => {
    it('should return current authenticated user', () => {
      // Arrange
      (auth as MockAuth).currentUser = mockUser;

      // Act
      const user = getCurrentUser();

      // Assert
      expect(user).not.toBeNull();
      expect(user?.uid).toBe('test-uid-123');
      expect(user?.email).toBe('test@example.com');
      expect(user?.emailVerified).toBe(true);
    });

    it('should return null when no user is authenticated', () => {
      // Arrange
      (auth as MockAuth).currentUser = null;

      // Act
      const user = getCurrentUser();

      // Assert
      expect(user).toBeNull();
    });

    it('should handle user with unverified email', () => {
      // Arrange
      const unverifiedUser: User = { ...mockUser, emailVerified: false };
      (auth as MockAuth).currentUser = unverifiedUser;

      // Act
      const user = getCurrentUser();

      // Assert
      expect(user?.emailVerified).toBe(false);
      expect(user?.uid).toBe('test-uid-123');
      expect(user?.email).toBe('test@example.com');
    });

    it('should handle user with null email', () => {
      // Arrange
      const nullEmailUser: User = { ...mockUser, email: null };
      (auth as MockAuth).currentUser = nullEmailUser;

      // Act
      const user = getCurrentUser();

      // Assert
      expect(user?.email).toBeNull();
      expect(user?.uid).toBe('test-uid-123');
    });
  });

  describe('observeAuthState', () => {
    it('should set up auth state observer and return unsubscribe function', () => {
      // Arrange
      const mockUnsubscribe: Unsubscribe = jest.fn();
      const mockCallback = jest.fn();
      mockOnAuthStateChanged.mockReturnValue(mockUnsubscribe);

      // Act
      const observer = observeAuthState(mockCallback);

      // Assert
      expect(mockOnAuthStateChanged).toHaveBeenCalledWith(auth, expect.any(Function));
      expect(observer.unsubscribe).toBe(mockUnsubscribe);
    });

    it('should call callback with mapped user when user signs in', () => {
      // Arrange
      const mockCallback = jest.fn();
      let capturedObserver: NextOrObserver<User> | undefined;
      
      mockOnAuthStateChanged.mockImplementation((_, observer) => {
        capturedObserver = observer;
        return jest.fn();
      });

      observeAuthState(mockCallback);

      // Act - simulate Firebase calling our observer with a user
      expect(capturedObserver).toBeDefined();
      if (typeof capturedObserver === 'function') {
        capturedObserver(mockUser);
      }

      // Assert
      expect(mockCallback).toHaveBeenCalledWith({
        uid: 'test-uid-123',
        email: 'test@example.com',
        emailVerified: true
      });
    });

    it('should call callback with null when user signs out', () => {
      // Arrange
      const mockCallback = jest.fn();
      let capturedObserver: NextOrObserver<User> | undefined;
      
      mockOnAuthStateChanged.mockImplementation((_, observer) => {
        capturedObserver = observer;
        return jest.fn();
      });

      observeAuthState(mockCallback);

      // Act - simulate Firebase calling our observer with null
      expect(capturedObserver).toBeDefined();
      if (typeof capturedObserver === 'function') {
        capturedObserver(null);
      }

      // Assert
      expect(mockCallback).toHaveBeenCalledWith(null);
    });

    it('should handle observer object with next method', () => {
      // Arrange
      const mockCallback = jest.fn();
      let capturedObserver: NextOrObserver<User> | undefined;
      
      mockOnAuthStateChanged.mockImplementation((_, observer) => {
        capturedObserver = observer;
        return jest.fn();
      });

      observeAuthState(mockCallback);

      // Act - simulate Firebase calling observer.next if it's an observer object
      expect(capturedObserver).toBeDefined();
      if (typeof capturedObserver === 'object' && capturedObserver !== null && 'next' in capturedObserver) {
        capturedObserver.next(mockUser);
      }

      // Note: This test verifies our implementation can handle both function and observer patterns
      // In practice, our implementation always passes a function, so this test mainly documents the type safety
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty email and password gracefully in sign up', async () => {
      // Act
      const result = await signUpUser({ email: '', password: '' });

      // Assert
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.code).toBe('auth/invalid-email');
        expect(result.message).toBe('Invalid email format');
      }
      expect(mockCreateUserWithEmailAndPassword).not.toHaveBeenCalled();
    });

    it('should handle empty email and password gracefully in sign in', async () => {
      // Act
      const result = await signInUser({ email: '', password: '' });

      // Assert
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.code).toBe('auth/invalid-email');
        expect(result.message).toBe('Invalid email format');
      }
      expect(mockSignInWithEmailAndPassword).not.toHaveBeenCalled();
    });

    it('should handle very long email address', async () => {
      // Arrange
      const longEmail = 'a'.repeat(250) + '@example.com';
      mockSignInWithEmailAndPassword.mockResolvedValue(mockUserCredential);

      // Act
      const result = await signInUser({ email: longEmail, password: 'password123' });

      // Assert
      expect(mockSignInWithEmailAndPassword).toHaveBeenCalledWith(auth, longEmail, 'password123');
      expect(result.success).toBe(true);
    });

    it('should handle complex password with special characters', async () => {
      // Arrange
      const complexPassword = 'P@ssw0rd!#$%^&*()_+-=[]{}|;:,.<>?';
      mockCreateUserWithEmailAndPassword.mockResolvedValue(mockUserCredential);

      // Act
      const result = await signUpUser({ 
        email: 'user@example.com', 
        password: complexPassword 
      });

      // Assert
      expect(mockCreateUserWithEmailAndPassword).toHaveBeenCalledWith(
        auth, 
        'user@example.com', 
        complexPassword
      );
      expect(result.success).toBe(true);
    });

    it('should handle unknown Firebase error', async () => {
      // Arrange
      const unknownError = new Error('Something unexpected happened');
      mockSignInWithEmailAndPassword.mockRejectedValue(unknownError);

      // Act
      const result = await signInUser({ email: 'user@example.com', password: 'password123' });

      // Assert
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.code).toBe('auth/unknown');
        expect(result.message).toBe('Something unexpected happened');
      }
    });
  });

  describe('Integration Tests', () => {
    it('should handle complete authentication flow', async () => {
      // Arrange
      const userData = { email: 'user@example.com', password: 'password123' };
      mockCreateUserWithEmailAndPassword.mockResolvedValue(mockUserCredential);
      mockSignInWithEmailAndPassword.mockResolvedValue(mockUserCredential);
      mockSignOut.mockResolvedValue();

      // Act & Assert - Sign up
      const signUpResult = await signUpUser(userData);
      expect(signUpResult.success).toBe(true);

      // Act & Assert - Sign in
      const signInResult = await signInUser(userData);
      expect(signInResult.success).toBe(true);

      // Act & Assert - Sign out
      const signOutResult = await signOutUser();
      expect(signOutResult.success).toBe(true);
    });

    it('should handle sign up failure followed by successful sign in', async () => {
      // Arrange
      const userData = { email: 'existing@example.com', password: 'password123' };
      const emailInUseError: FirebaseAuthError = {
        code: 'auth/email-already-in-use',
        message: 'The email address is already in use by another account.',
        name: 'FirebaseError',
        customData: { appName: 'cyon-dashboard-portfolio' },
      } as FirebaseAuthError;

      mockCreateUserWithEmailAndPassword.mockRejectedValue(emailInUseError);
      mockSignInWithEmailAndPassword.mockResolvedValue(mockUserCredential);

      // Act & Assert - Sign up fails
      const signUpResult = await signUpUser(userData);
      expect(signUpResult.success).toBe(false);

      // Act & Assert - Sign in succeeds
      const signInResult = await signInUser(userData);
      expect(signInResult.success).toBe(true);
    });
  });
});
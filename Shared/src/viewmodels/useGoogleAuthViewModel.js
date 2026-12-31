import { useState, useCallback } from 'react';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import {
  signInWithGoogle,
  verifyGoogleEmailOnly,
} from '../services/GoogleAuthService';

const useGoogleAuthViewModel = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleGoogleSignIn = useCallback(async () => {
    if (loading) return null;

    setLoading(true);
    setError(null);

    try {
      const result = await signInWithGoogle();

      if (!result.success && !result.cancelled) {
        setError(result.error || 'Google Sign-In failed.');
      }

      return result;
    } catch (err) {
      const message = err.message || 'Something went wrong.';
      setError(message);

      return {
        success: false,
        cancelled: false,
        error: message,
      };
    } finally {
      setLoading(false);
    }
  }, [loading]);

  // Verifies Gmail via Google picker without modifying Firebase Auth session
  const handleVerifyGoogleEmail = useCallback(async () => {
    if (loading) return null;

    setLoading(true);
    setError(null);

    try {
      const result = await verifyGoogleEmailOnly();

      if (!result.success && !result.cancelled) {
        setError(result.error || 'Google email verification failed.');
      }

      return result;
    } catch (err) {
      const message = err.message || 'Something went wrong.';
      setError(message);

      return {
        success: false,
        cancelled: false,
        error: message,
      };
    } finally {
      setLoading(false);
    }
  }, [loading]);

  const handleGoogleSignOut = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      await GoogleSignin.signOut();
      return { success: true };
    } catch (err) {
      const message = err.message || 'Google Sign-Out failed.';
      setError(message);
      return {
        success: false,
        error: message,
      };
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    handleGoogleSignIn,
    handleVerifyGoogleEmail,
    handleGoogleSignOut,
    loading,
    error,
  };
};

export default useGoogleAuthViewModel;

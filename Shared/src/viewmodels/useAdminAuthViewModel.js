import { useState, useCallback } from 'react';
import AdminAuthRepository from '../repositories/AdminAuthRepository';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const useAdminAuthViewModel = (onLoginSuccess) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleEmailChange = useCallback(
    (value) => {
      setEmail(value);
      if (error) setError(null);
    },
    [error]
  );

  const handlePasswordChange = useCallback(
    (value) => {
      setPassword(value);
      if (error) setError(null);
    },
    [error]
  );

  const toggleShowPassword = useCallback(() => {
    setShowPassword((prev) => !prev);
  }, []);

  const handleLogin = useCallback(
    async (e) => {
      if (e?.preventDefault) e.preventDefault();
      if (loading) return;

      const cleanEmail = email.trim();

      if (!cleanEmail) {
        setError('Please enter your admin email.');
        return;
      }

      if (!EMAIL_REGEX.test(cleanEmail)) {
        setError('Please enter a valid email address.');
        return;
      }

      if (!password) {
        setError('Please enter your password.');
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const result = await AdminAuthRepository.loginAdmin(
          cleanEmail,
          password
        );

        if (result?.success && result.admin) {
          setAdmin(result.admin);
          if (typeof onLoginSuccess === 'function') {
            onLoginSuccess(result.admin);
          }
        }
      } catch (err) {
        const code = err?.code || '';
        if (
          code === 'auth/invalid-credential' ||
          code === 'auth/wrong-password' ||
          code === 'auth/user-not-found'
        ) {
          setError('Invalid email or password.');
        } else if (code === 'auth/too-many-requests') {
          setError('Too many failed attempts. Please try again later.');
        } else {
          setError(err?.message || 'Unable to sign in. Please try again.');
        }
      } finally {
        setLoading(false);
      }
    },
    [email, password, loading, onLoginSuccess]
  );

  const handleForgotPassword = useCallback(async () => {
    const cleanEmail = email.trim();
    if (!cleanEmail || !EMAIL_REGEX.test(cleanEmail)) {
      setError('Enter your valid admin email above to reset your password.');
      return false;
    }

    try {
      setLoading(true);
      setError(null);
      await AdminAuthRepository.resetAdminPassword(cleanEmail);
      return true;
    } catch (err) {
      setError(err?.message || 'Failed to send password reset email.');
      return false;
    } finally {
      setLoading(false);
    }
  }, [email]);

  const handleLogout = useCallback(async () => {
    await AdminAuthRepository.logoutAdmin();
    setAdmin(null);
  }, []);

  return {
    email,
    password,
    showPassword,
    admin,
    loading,
    error,
    handleEmailChange,
    handlePasswordChange,
    toggleShowPassword,
    handleLogin,
    handleForgotPassword,
    handleLogout,
  };
};

export default useAdminAuthViewModel;

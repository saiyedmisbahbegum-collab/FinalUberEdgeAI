import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  verifyPasswordResetCode,
  confirmPasswordReset,
} from 'firebase/auth';
import { firebaseAuth } from '@uberedgeai/shared/firebase/web';

export const useResetPasswordViewModel = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const oobCode = searchParams.get('oobCode') || '';

  const [verifiedEmail, setVerifiedEmail] = useState('');
  const [verifyingCode, setVerifyingCode] = useState(true);
  const [codeError, setCodeError] = useState('');

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // 1. Validate the oobCode as soon as the page opens
  useEffect(() => {
    let isMounted = true;

    const checkCode = async () => {
      if (!oobCode) {
        if (isMounted) {
          setCodeError('Invalid or missing password reset link.');
          setVerifyingCode(false);
        }
        return;
      }

      try {
        const email = await verifyPasswordResetCode(firebaseAuth, oobCode);
        if (isMounted) {
          setVerifiedEmail(email || '');
          setCodeError('');
        }
      } catch {
        if (isMounted) {
          setCodeError(
            'This password reset link has expired or has already been used.'
          );
        }
      } finally {
        if (isMounted) {
          setVerifyingCode(false);
        }
      }
    };

    checkCode();
    return () => {
      isMounted = false;
    };
  }, [oobCode]);

  const handleNewPasswordChange = useCallback(
    (value) => {
      setNewPassword(value);
      if (error) setError('');
    },
    [error]
  );

  const handleConfirmPasswordChange = useCallback(
    (value) => {
      setConfirmPassword(value);
      if (error) setError('');
    },
    [error]
  );

  const toggleShowNewPassword = useCallback(() => {
    setShowNewPassword((prev) => !prev);
  }, []);

  const toggleShowConfirmPassword = useCallback(() => {
    setShowConfirmPassword((prev) => !prev);
  }, []);

  // 2. Submit the new password to Firebase Auth
  const handleResetSubmit = useCallback(
    async (e) => {
      if (e?.preventDefault) e.preventDefault();
      if (loading || verifyingCode || codeError) return;

      setError('');
      setSuccessMessage('');

      if (!newPassword) {
        setError('Please enter a new password.');
        return;
      }

      if (newPassword.length < 8) {
        setError('Password must be at least 8 characters long.');
        return;
      }

      if (newPassword !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }

      try {
        setLoading(true);
        await confirmPasswordReset(firebaseAuth, oobCode, newPassword);
        setSuccessMessage(
          'Password updated successfully! Redirecting to login...'
        );

        setTimeout(() => {
          navigate('/', { replace: true });
        }, 1800);
      } catch (err) {
        const code = err?.code || '';
        if (code === 'auth/expired-action-code' || code === 'auth/invalid-action-code') {
          setError('This reset link has expired. Please request a new one.');
        } else if (code === 'auth/weak-password') {
          setError('Please choose a stronger password (at least 8 characters).');
        } else {
          setError(err?.message || 'Unable to reset password. Please try again.');
        }
      } finally {
        setLoading(false);
      }
    },
    [
      codeError,
      confirmPassword,
      loading,
      navigate,
      newPassword,
      oobCode,
      verifyingCode,
    ]
  );

  const onBackToLoginClick = useCallback(
    (e) => {
      if (e?.preventDefault) e.preventDefault();
      navigate('/');
    },
    [navigate]
  );

  const onRequestNewLinkClick = useCallback(
    (e) => {
      if (e?.preventDefault) e.preventDefault();
      navigate('/forgot-password');
    },
    [navigate]
  );

  return {
    verifiedEmail,
    verifyingCode,
    codeError,
    newPassword,
    confirmPassword,
    showNewPassword,
    showConfirmPassword,
    loading,
    error,
    successMessage,
    handleNewPasswordChange,
    handleConfirmPasswordChange,
    toggleShowNewPassword,
    toggleShowConfirmPassword,
    handleResetSubmit,
    onBackToLoginClick,
    onRequestNewLinkClick,
  };
};

export default useResetPasswordViewModel;

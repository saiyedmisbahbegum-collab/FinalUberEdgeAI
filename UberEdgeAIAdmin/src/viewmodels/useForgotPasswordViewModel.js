import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import useAdminAuthViewModel from '@uberedgeai/shared/viewmodels/useAdminAuthViewModel';

export const useForgotPasswordViewModel = (onBackToLogin) => {
  const navigate = useNavigate();
  const [statusMessage, setStatusMessage] = useState('');

  const {
    email,
    loading,
    error,
    handleEmailChange: baseHandleEmailChange,
    handleForgotPassword,
  } = useAdminAuthViewModel();

  const handleEmailChange = useCallback(
    (value) => {
      if (statusMessage) setStatusMessage('');
      baseHandleEmailChange(value);
    },
    [baseHandleEmailChange, statusMessage]
  );

  const handleSubmit = useCallback(
    async (e) => {
      if (e?.preventDefault) e.preventDefault();
      if (loading) return;

      setStatusMessage('');
      const sent = await handleForgotPassword();

      if (sent) {
        setStatusMessage('Password reset link sent to your email!');
      }
    },
    [handleForgotPassword, loading]
  );

  const handleBackClick = useCallback(
    (e) => {
      if (e?.preventDefault) e.preventDefault();
      if (typeof onBackToLogin === 'function') {
        onBackToLogin();
        return;
      }
      navigate('/');
    },
    [navigate, onBackToLogin]
  );

  return {
    email,
    error,
    statusMessage,
    loading,
    handleEmailChange,
    handleSubmit,
    handleBackClick,
  };
};

export default useForgotPasswordViewModel;

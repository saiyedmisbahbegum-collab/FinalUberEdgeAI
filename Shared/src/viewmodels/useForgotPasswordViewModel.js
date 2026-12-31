import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import useAdminAuthViewModel from '@uberedgeai/shared/viewmodels/useAdminAuthViewModel';

export const useForgotPasswordViewModel = () => {
  const navigate = useNavigate();
  const [successMessage, setSuccessMessage] = useState('');

  const {
    email,
    loading,
    error,
    handleEmailChange: baseHandleEmailChange,
    handleForgotPassword,
  } = useAdminAuthViewModel();

  const handleEmailChange = useCallback(
    (value) => {
      if (successMessage) setSuccessMessage('');
      baseHandleEmailChange(value);
    },
    [baseHandleEmailChange, successMessage]
  );

  const onSubmitReset = useCallback(
    async (e) => {
      if (e?.preventDefault) e.preventDefault();
      if (loading) return;

      setSuccessMessage('');
      const sent = await handleForgotPassword();

      if (sent) {
        setSuccessMessage(
          'Password reset link sent! Please check your email inbox (and spam folder).'
        );
      }
    },
    [handleForgotPassword, loading]
  );

  const onBackToLoginClick = useCallback(
    (e) => {
      if (e?.preventDefault) e.preventDefault();
      navigate('/login');
    },
    [navigate]
  );

  return {
    email,
    loading,
    error,
    successMessage,
    handleEmailChange,
    onSubmitReset,
    onBackToLoginClick,
  };
};

export default useForgotPasswordViewModel;

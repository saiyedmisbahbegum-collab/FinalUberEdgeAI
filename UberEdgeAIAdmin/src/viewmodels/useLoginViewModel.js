import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
} from 'firebase/auth';
import { firebaseAuth } from '@uberedgeai/shared/firebase/web';
import useAdminAuthViewModel from '@uberedgeai/shared/viewmodels/useAdminAuthViewModel';

export const useLoginViewModel = () => {
  const navigate = useNavigate();
  const [rememberMe, setRememberMe] = useState(false);

  const {
    email,
    password,
    showPassword,
    loading,
    error,
    handleEmailChange,
    handlePasswordChange,
    toggleShowPassword,
    handleLogin,
  } = useAdminAuthViewModel(() => {
    navigate('/dashboard', { replace: true });
  });

  const toggleRememberMe = useCallback((checked) => {
    setRememberMe(Boolean(checked));
  }, []);

  const onSubmitLogin = useCallback(
    async (e) => {
      if (e?.preventDefault) e.preventDefault();
      if (loading) return;

      try {
        await setPersistence(
          firebaseAuth,
          rememberMe ? browserLocalPersistence : browserSessionPersistence
        );
      } catch (err) {
        console.warn('Unable to set auth persistence:', err);
      }

      await handleLogin(e);
    },
    [loading, rememberMe, handleLogin]
  );

  const onForgotPasswordClick = useCallback(
    (e) => {
      if (e?.preventDefault) e.preventDefault();
      navigate('/forgot-password');
    },
    [navigate]
  );

  const onBackToAppClick = useCallback(
    (e) => {
      if (e?.preventDefault) e.preventDefault();
      navigate('/');
    },
    [navigate]
  );

  return {
    email,
    password,
    showPassword,
    rememberMe,
    loading,
    error,
    handleEmailChange,
    handlePasswordChange,
    toggleShowPassword,
    toggleRememberMe,
    onSubmitLogin,
    onForgotPasswordClick,
    onBackToAppClick,
  };
};

export default useLoginViewModel;

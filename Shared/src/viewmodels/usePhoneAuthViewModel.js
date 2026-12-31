
import { useState, useCallback } from 'react';

import PhoneAuthRepository from '@uberedgeai/shared/repositories/PhoneAuthRepository';

const usePhoneAuthViewModel = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const sendPhoneOTP = useCallback(async (phoneNumber) => {
    try {
      setLoading(true);
      setError('');

      const result =
        await PhoneAuthRepository.sendPhoneOTP(phoneNumber);

      if (result?.success === false) {
        throw new Error(result.message || 'Failed to send OTP');
      }

      return result;

    } catch (err) {
      console.error('Send Phone OTP Error:', err);
      setError(err.message);

      return {
        success: false,
        message: err.message,
      };

    } finally {
      setLoading(false);
    }
  }, []);


  const verifyPhoneOTP = useCallback(async (otp) => {
    try {
      setLoading(true);
      setError('');

      const result =
        await PhoneAuthRepository.verifyPhoneOTP(otp);

      if (!result?.success) {
        throw new Error(result?.message || 'OTP verification failed');
      }

      setUser(result.user);

      return result;

    } catch (err) {
      console.error('Verify Phone OTP Error:', err);
      setError(err.message);

      return {
        success: false,
        message: err.message,
      };

    } finally {
      setLoading(false);
    }
  }, []);


  const resendPhoneOTP = useCallback(async (phoneNumber) => {
    try {
      setLoading(true);
      setError('');

      const result =
        await PhoneAuthRepository.resendPhoneOTP(phoneNumber);

      if (result?.success === false) {
        throw new Error(result.message || 'Failed to resend OTP');
      }

      return result;

    } catch (err) {
      console.error('Resend Phone OTP Error:', err);
      setError(err.message);

      return {
        success: false,
        message: err.message,
      };

    } finally {
      setLoading(false);
    }
  }, []);

  const getAuthDetails = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const result = await PhoneAuthRepository.getAuthDetails();

      if (!result?.success || !result?.user?.uid) {
        throw new Error(
          result?.message || 'Unable to get authentication details'
        );
      }

      setUser(result.user);

      return result.user;

    } catch (err) {
      console.error('Get Auth Details Error:', err);
      setError(err.message);
      throw err;

    } finally {
      setLoading(false);
    }
  }, []);


  const logout = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const result = await PhoneAuthRepository.logout();

      setUser(null);

      return result;

    } catch (err) {
      console.error('Phone Auth Logout Error:', err);
      setError(err.message);

      return {
        success: false,
        message: err.message,
      };

    } finally {
      setLoading(false);
    }
  }, []);

  return {
    // State
    user,
    loading,
    error,

    // Authentication methods
    sendPhoneOTP,
    verifyPhoneOTP,
    resendPhoneOTP,
    getAuthDetails,
    logout,
  };
};

export default usePhoneAuthViewModel;

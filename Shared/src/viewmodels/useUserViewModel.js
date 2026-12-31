
import { useState, useCallback } from 'react';
import UserRepository from '../repositories/UserRepository';

const useUserViewModel = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const run = useCallback(async (operation) => {
    setLoading(true);
    setError(null);

    try {
      const result = await operation();

      if (result !== undefined) {
        setUser(result);
      }

      return result;
    } catch (err) {
      setError(err?.message || 'Something went wrong.');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Add Customer
 const addCustomer = useCallback(async (userData) => {
  try {
    return await UserRepository.saveUserProfile({
      ...userData,
      role: 'customer',
    });
  } catch (error) {
    console.error('Error adding customer:', error);
    throw error; // Re-throw if the calling screen handles errors, or remove this line
  }
}, []);

const addDriver = useCallback(async (userData) => {
  try {
    return await UserRepository.saveUserProfile({
      ...userData,
      role: 'driver',
    });
  } catch (error) {
    console.error('Error adding driver:', error);
    throw error;
  }
}, []);

  const saveUserProfile = useCallback(
    (userData) => run(() => UserRepository.saveUserProfile(userData)),
    [run]
  );

  const getUserProfile = useCallback(
    () => run(() => UserRepository.getUserProfile()),
    [run]
  );

  const updateUserProfile = useCallback(
    (userData) => run(() => UserRepository.updateUserProfile(userData)),
    [run]
  );

  const fetchUserDetail = useCallback(async (uid) => {
    setLoading(true);
    setError(null);

    try {
      const userData = await UserRepository.getUserProfile(uid);

      if (!userData) {
        setError('User profile not found.');
        setUser(null);
        return null;
      }

      setUser(userData);
      return userData;
    } catch (err) {
      console.error('User Check ViewModel Error:', err);
      setError(err?.message || 'Something went wrong.');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const userCheckExists = useCallback(async (uid) => {
    setLoading(true);
    setError(null);

    try {
      const response = await UserRepository.userCheckExists(uid);

      if (!response.success) {
        setError(response.message);
        return null;
      }

      return response;
    } catch (err) {
      console.error('User Check ViewModel Error:', err);
      setError(err?.message || 'Something went wrong.');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);
  const updateEmail = useCallback(async (uid, newEmail) => {
    setLoading(true);
    setError(null);
    try {
      const res = await userRepository.updateUserEmail(uid, newEmail);
      setUserDetail((prev) =>
        prev ? { ...prev, email: res.email, emailVerified: true } : prev
      );
      return { success: true, email: res.email };
    } catch (err) {
      const message = err?.message || 'Unable to update email.';
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    user,
    loading,
    error,
    addCustomer,
    addDriver,
    saveUserProfile,
    getUserProfile,
    updateUserProfile,
    userCheckExists,
    fetchUserDetail,
  };
};

export default useUserViewModel;

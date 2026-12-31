import { useCallback } from 'react';
import { PersistentStorageService } from '../services/PersistentStorageService';

const usePersistentStorageViewModel = (appType) => {

  const handleUserCreated = useCallback(async (uid) => {
    try {
      if (!uid) return null;

      await PersistentStorageService.saveUserStep(appType, uid, false);

      const session = await PersistentStorageService.getSession(appType);
      return session.userCreated ? session : null;
    } catch (error) {
      console.error('Failed to save user:', error);
      return null;
    }
  }, [appType]);

  const handleProfileCreated = useCallback(async (isApproved = false) => {
    try {
      await PersistentStorageService.markProfileCreated(appType, isApproved);

      return await PersistentStorageService.getSession(appType);
    } catch (error) {
      console.error('Failed to save profile status:', error);
      return null;
    }
  }, [appType]);

  const handleLoginSuccess = useCallback(async (uid, isProfileCreated = false) => {
    try {
      if (!uid) return null;

      await PersistentStorageService.saveUserStep( appType, uid, isProfileCreated );
      return await PersistentStorageService.getSession(appType);
    } catch (error) {
      console.error('Failed to save login session:', error);
      return null;
    }
  }, [appType]);

  const handleLogout = useCallback(async () => {
    try {
      await PersistentStorageService.clearSession(appType);
      return true;
    } catch (error) {
      console.error('Failed to clear session:', error);
      return false;
    }
  }, [appType]);

  const getSession = useCallback(async () => {
    return await PersistentStorageService.getSession(appType);
  }, [appType]);

  return {
    handleUserCreated,
    handleProfileCreated,
    handleLoginSuccess,
    handleLogout,
    getSession,
  };
};

export default usePersistentStorageViewModel;
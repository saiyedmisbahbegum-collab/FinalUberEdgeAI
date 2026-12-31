import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';

import PersistentStorageModel from '../models/PersistentStorageModel';

const getKeys = (appType) => {
  if (!['customer', 'driver'].includes(appType)) {
    throw new Error('Invalid app type.');
  }

  return {
    UID_KEY: `${appType}_user_uid`,
    ONBOARDING_KEY: `${appType}_onboarding_status`,
  };
};

export const PersistentStorageService = {
  async saveUserStep(appType, uid, isProfileCreated = false) {
    const { UID_KEY, ONBOARDING_KEY } = getKeys(appType);

    await SecureStore.setItemAsync(UID_KEY, String(uid));

    await AsyncStorage.setItem(
      ONBOARDING_KEY,
      JSON.stringify({
        userCreated: true,
        profileCreated: Boolean(isProfileCreated),
        profileApproved: false,
      })
    );
  },

  async markProfileCreated(appType, isApproved = false) {
    const { UID_KEY, ONBOARDING_KEY } = getKeys(appType);
    const uid = await SecureStore.getItemAsync(UID_KEY);

    if (!uid) return;

    const current = await this.getSession(appType);

    await AsyncStorage.setItem(
      ONBOARDING_KEY,
      JSON.stringify({
        userCreated: true,
        profileCreated: true,
        profileApproved: Boolean(isApproved),
      })
    );
  },

  async getSession(appType) {
    const { UID_KEY, ONBOARDING_KEY } = getKeys(appType);

    try {
      const uid = await SecureStore.getItemAsync(UID_KEY);
      const rawStatus = await AsyncStorage.getItem(ONBOARDING_KEY);

      if (uid && !rawStatus) {
        await SecureStore.deleteItemAsync(UID_KEY);
        return PersistentStorageModel();
      }

      const status = rawStatus ? JSON.parse(rawStatus) : {};

      return PersistentStorageModel({
        uid,
        userCreated: status.userCreated,
        profileCreated: status.profileCreated,
        profileApproved: status.profileApproved,
      });
    } catch (error) {
      console.error('Error reading session:', error);
      return PersistentStorageModel();
    }
  },

  async clearSession(appType) {
    const { UID_KEY, ONBOARDING_KEY } = getKeys(appType);

    await SecureStore.deleteItemAsync(UID_KEY);
    await AsyncStorage.removeItem(ONBOARDING_KEY);
  },
};
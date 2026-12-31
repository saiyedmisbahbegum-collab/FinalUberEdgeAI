import { Platform, PermissionsAndroid } from 'react-native';
import { doc, updateDoc, serverTimestamp } from '@react-native-firebase/firestore';
import { firestoreDb } from '../firebase/native';

let messagingModule = null;
let notifee = null;
let AndroidImportance = { HIGH: 4 };

try {
  messagingModule = require('@react-native-firebase/messaging').default;
} catch (e) {
  console.warn('[FCM Init] @react-native-firebase/messaging not available:', e?.message);
}

try {
  const notifeePkg = require('@notifee/react-native');
  notifee = notifeePkg.default || notifeePkg;
  AndroidImportance = notifeePkg.AndroidImportance || AndroidImportance;
} catch (e) {
  console.warn('[FCM Init] @notifee/react-native not available:', e?.message);
}

async function ensureAndroidChannel() {
  if (Platform.OS !== 'android' || !notifee) return 'ride_updates';
  const channelId = await notifee.createChannel({
    id: 'ride_updates',
    name: 'Ride Updates',
    importance: AndroidImportance.HIGH,
    sound: 'default',
    vibration: true,
  });
  console.log('[FCM Channel] Ready:', channelId);
  return channelId;
}

export async function displaySystemNotification(title, body, data = {}) {
  console.log('[FCM Display] Showing system notification:', title, '|', body);
  if (!notifee) {
    console.warn('[FCM Display] Notifee unavailable');
    return;
  }
  const channelId = await ensureAndroidChannel();
  await notifee.displayNotification({
    title: title || 'UberEdgeAI',
    body: body || '',
    data,
    android: {
      channelId,
      importance: AndroidImportance.HIGH,
      pressAction: { id: 'default' },
      sound: 'default',
    },
  });
}

if (messagingModule) {
  messagingModule().setBackgroundMessageHandler(async (remoteMessage) => {
    console.log('[FCM Step 4 Background/Quit Received]', JSON.stringify(remoteMessage));
    const title =
      remoteMessage?.notification?.title || remoteMessage?.data?.title;
    const body =
      remoteMessage?.notification?.body || remoteMessage?.data?.body;
    if (!remoteMessage?.notification && title) {
      await displaySystemNotification(title, body, remoteMessage?.data || {});
    }
  });
}

export const PushNotificationService = {
  async registerDeviceToken(uid) {
    console.log(
      '[FCM Step 1] registerDeviceToken -> uid:',
      uid,
      '| messagingModule:',
      !!messagingModule,
      '| notifee:',
      !!notifee
    );
    if (!uid || !messagingModule) return null;

    try {
      await ensureAndroidChannel();

      if (Platform.OS === 'android' && Platform.Version >= 33) {
        const perm = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
        );
        console.log('[FCM Step 1b] POST_NOTIFICATIONS result:', perm);
      }

      const authStatus = await messagingModule().requestPermission();
      console.log('[FCM Step 1c] Firebase authStatus:', authStatus);

      const enabled =
        authStatus === messagingModule.AuthorizationStatus.AUTHORIZED ||
        authStatus === messagingModule.AuthorizationStatus.PROVISIONAL;

      if (!enabled) {
        console.warn('[FCM Step 1d] Permission denied by user/OS');
        return null;
      }

      const token = await messagingModule().getToken();
      console.log(
        '[FCM Step 1e] FCM Token:',
        token ? `${token.slice(0, 24)}...` : 'NULL'
      );

      if (token) {
        await updateDoc(doc(firestoreDb, 'users', uid), {
          fcmToken: token,
          updatedAt: serverTimestamp(),
        });
        console.log('[FCM Step 1f] Saved fcmToken to Firestore users/' + uid);
      }

      return token;
    } catch (err) {
      console.error('[FCM Step 1 ERROR]', err?.code, err?.message);
      return null;
    }
  },

  subscribeTokenRefresh(uid) {
    if (!uid || !messagingModule) return () => {};
    return messagingModule().onTokenRefresh(async (newToken) => {
      console.log('[FCM Token Refreshed]', newToken?.slice(0, 20));
      if (!newToken) return;
      await updateDoc(doc(firestoreDb, 'users', uid), {
        fcmToken: newToken,
        updatedAt: serverTimestamp(),
      }).catch((e) => console.warn('[FCM Token Refresh Save Error]', e?.message));
    });
  },

  subscribeForegroundMessages(onReceive) {
    if (!messagingModule) return () => {};
    return messagingModule().onMessage(async (remoteMessage) => {
      console.log('[FCM Step 4 Foreground Received]', JSON.stringify(remoteMessage));
      if (typeof onReceive === 'function') {
        onReceive(remoteMessage);
      }
    });
  },

  onNotificationOpenedApp(callback) {
    if (!messagingModule) return () => {};
    return messagingModule().onNotificationOpenedApp(callback);
  },

  async getInitialNotification() {
    if (!messagingModule) return null;
    try {
      return await messagingModule().getInitialNotification();
    } catch (_e) {
      return null;
    }
  },
};

export default PushNotificationService;

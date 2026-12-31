import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { firebaseAuth } from '../firebase/native';
import PushNotificationService, {
  displaySystemNotification,
} from '../services/PushNotificationService';

export function usePushNotifications(navigationRef, appType = 'driver') {
  const [uid, setUid] = useState(() => firebaseAuth?.currentUser?.uid || null);

  useEffect(() => {
    if (!firebaseAuth?.onAuthStateChanged) return () => {};
    const unsubAuth = firebaseAuth.onAuthStateChanged((user) => {
      setUid(user?.uid || null);
    });
    return unsubAuth;
  }, []);

  useEffect(() => {
    if (!uid) return;

    PushNotificationService.registerDeviceToken(uid);
    const unsubRefresh = PushNotificationService.subscribeTokenRefresh(uid);

    const handleNotificationNavigation = (remoteMessage) => {
      const { type, tripId } = remoteMessage?.data || {};
      const nav = navigationRef?.current || navigationRef;
      if (!tripId || !nav?.isReady?.()) return;

      if (appType === 'customer') {
        if (type === 'DRIVER_ARRIVED' || type === 'TRIP_STARTED') {
          nav.navigate('DriverDetailScreen', { tripId });
        }
      } else if (type === 'NEW_RIDE_OFFER') {
        nav.navigate('HomeScreen', { tripId });
      }
    };

    // Foreground message handling per your exact rules
    const unsubForeground = PushNotificationService.subscribeForegroundMessages(
      async (remoteMessage) => {
        const type = remoteMessage?.data?.type;
        const title =
          remoteMessage?.notification?.title ||
          remoteMessage?.data?.title ||
          'UberEdgeAI';
        const body =
          remoteMessage?.notification?.body ||
          remoteMessage?.data?.body ||
          '';

        // Rule 1: If NEW_RIDE_OFFER arrives while Driver app is OPEN, skip notification bar/popup
        if (type === 'NEW_RIDE_OFFER' && AppState.currentState === 'active') {
          return;
        }

        // Rule 2 & 3: Show DRIVER_ARRIVED and TRIP_STARTED in the Android notification bar
        if (type === 'DRIVER_ARRIVED' || type === 'TRIP_STARTED') {
          await displaySystemNotification(title, body, remoteMessage?.data || {});
        }
      }
    );

    const unsubOpened = PushNotificationService.onNotificationOpenedApp(
      (remoteMessage) => {
        handleNotificationNavigation(remoteMessage);
      }
    );

    PushNotificationService.getInitialNotification().then((remoteMessage) => {
      if (remoteMessage) {
        setTimeout(() => handleNotificationNavigation(remoteMessage), 800);
      }
    });

    return () => {
      unsubRefresh();
      unsubForeground();
      unsubOpened();
    };
  }, [appType, navigationRef, uid]);
}

export default usePushNotifications;

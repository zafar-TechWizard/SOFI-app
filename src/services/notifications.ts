/**
 * src/services/notifications.ts
 *
 * FCM (Firebase Cloud Messaging) setup for the Sofi app.
 *
 * Responsibilities:
 *   - Request notification permission on first launch
 *   - Get FCM token and write it to /sofi/device/fcm_token in Firebase
 *     (SOFi reads this when sending push notifications)
 *   - Handle foreground messages — show in-app toast via Redux
 *   - Handle notification tap from background — navigate to the card
 *   - Handle notification tap from quit state — navigate on boot
 *
 * Call setupNotifications() inside App.tsx once on mount.
 */

import messaging from '@react-native-firebase/messaging';
import notifee, { AndroidImportance } from '@notifee/react-native';
import { outboxRef, db } from './firebase';
import { store } from '../store/store';
import { showNotification } from '../store/notificationSlice';
import { navigateToCard } from '../navigation/navigationRef';
import { OutboxCard } from '../types/sdui';

// ── Token management ──────────────────────────────────────────────────────────

async function registerFCMToken(): Promise<void> {
  try {
    const token = await messaging().getToken();
    await db().ref('/sofi/device/fcm_token').set(token);

    // Refresh token when it rotates
    messaging().onTokenRefresh(async newToken => {
      await db().ref('/sofi/device/fcm_token').set(newToken);
    });
  } catch {
    // Silently fail — SOFi degrades to Realtime DB only
  }
}

// ── Navigate from FCM data payload ───────────────────────────────────────────

function handleNotificationTap(remoteMessage: any): void {
  const data = remoteMessage?.data;
  if (!data?.card_id) return;

  // The notification carries the card snapshot as JSON
  if (data.card_json) {
    try {
      const card: OutboxCard = JSON.parse(data.card_json);
      // Small delay to let NavigationContainer mount after quit-state boot
      setTimeout(() => navigateToCard(card as any), 300);
    } catch {
      // malformed payload — do nothing
    }
  }
}

// ── Main setup function ───────────────────────────────────────────────────────

export async function setupNotifications(): Promise<void> {
  // 1. Request permission
  const authStatus = await messaging().requestPermission();
  const granted =
    authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
    authStatus === messaging.AuthorizationStatus.PROVISIONAL;

  if (!granted) return;

  // 2. Store FCM token in Firebase so SOFi can find it
  await registerFCMToken();

  // 3. Foreground message handler — show heads-up via notifee + in-app toast
  messaging().onMessage(async remoteMessage => {
    const title = remoteMessage.notification?.title ?? 'SOFi';
    const body = remoteMessage.notification?.body ?? '';

    // Show real heads-up banner (works even when app is open)
    await notifee.displayNotification({
      title,
      body,
      android: {
        channelId: 'sofi_default',
        importance: AndroidImportance.HIGH,
        pressAction: { id: 'default' },
      },
    }).catch(() => {});

    // Also dispatch in-app toast
    store.dispatch(showNotification({ title, message: body, type: 'info' }));
  });

  // 4. Background → foreground tap (app was backgrounded, user taps notification)
  messaging().onNotificationOpenedApp(remoteMessage => {
    handleNotificationTap(remoteMessage);
  });

  // 5. Quit state tap (app was closed, user taps notification, app boots)
  const initialMessage = await messaging().getInitialNotification();
  if (initialMessage) {
    handleNotificationTap(initialMessage);
  }
}

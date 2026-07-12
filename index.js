import { AppRegistry, Linking, Platform } from 'react-native';
import App from './App';
import { name as appName } from './app.json';
import notifee, { EventType } from '@notifee/react-native';
import messaging from '@react-native-firebase/messaging';

// ── Notifee background action handler ─────────────────────────────────────────
notifee.onBackgroundEvent(async ({ type, detail }) => {
  const { notification, pressAction } = detail;

  if (type === EventType.ACTION_PRESS && pressAction.id === 'call_action') {
    const phoneNumber = '+917206075613';
    const url = Platform.OS === 'ios' ? `telprompt:${phoneNumber}` : `tel:${phoneNumber}`;
    await Linking.openURL(url).catch(() => {});
  }

  if (type === EventType.ACTION_PRESS && pressAction.id === 'message_action') {
    const phoneNumber = '+917206075613';
    const body = 'Running a bit late for the meeting, be there in 5.';
    const sep = Platform.OS === 'ios' ? '&' : '?';
    await Linking.openURL(`sms:${phoneNumber}${sep}body=${encodeURIComponent(body)}`).catch(() => {});
  }

  if (notification.id) {
    await notifee.cancelNotification(notification.id);
  }
});

// ── FCM background/quit message handler ───────────────────────────────────────
// Must be registered before AppRegistry.registerComponent.
// When the app is killed, Android spawns a headless JS task using this handler.
messaging().setBackgroundMessageHandler(async _remoteMessage => {
  // System tray notification is shown automatically by FCM.
  // Card navigation happens in notifications.ts when the user taps and the app opens.
});

// Explicit headless task registration ensures Android can find it even in killed state.
AppRegistry.registerHeadlessTask(
  'ReactNativeFirebaseMessagingHeadlessTask',
  () => async (_message) => { /* handled above */ },
);

AppRegistry.registerComponent(appName, () => App);

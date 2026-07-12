import React, { useEffect } from 'react';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { NavigationContainer } from '@react-navigation/native';
import { store, persistor } from './src/store/store';
import { AppNavigator } from './src/navigation/AppNavigator';
import { SofiNotification } from './src/components/SofiNotification';
import { navigationRef, navigateToCard } from './src/navigation/navigationRef';
import { setupNotifications } from './src/services/notifications';
import notifee, { EventType, AndroidImportance } from '@notifee/react-native';
import { Linking, Platform } from 'react-native';

const AppContent: React.FC = React.memo(() => {
  useEffect(() => {
    // Notifee foreground action handler (call / SMS action buttons on notifications)
    const unsubNotifee = notifee.onForegroundEvent(async ({ type, detail }) => {
      const { notification, pressAction } = detail;

      if (type === EventType.ACTION_PRESS && pressAction?.id === 'call_action') {
        const phoneNumber = '+917206075613';
        const url = Platform.OS === 'ios' ? `telprompt:${phoneNumber}` : `tel:${phoneNumber}`;
        await Linking.openURL(url).catch(() => {});
      }

      if (type === EventType.ACTION_PRESS && pressAction?.id === 'message_action') {
        const phoneNumber = '+917206075613';
        const body = 'Running a bit late for the meeting, be there in 5.';
        const sep = Platform.OS === 'ios' ? '&' : '?';
        await Linking.openURL(`sms:${phoneNumber}${sep}body=${encodeURIComponent(body)}`).catch(() => {});
      }

      if (type === EventType.PRESS && notification?.data?.card_json) {
        try {
          const card = JSON.parse(notification.data.card_json as string);
          setTimeout(() => navigateToCard(card), 200);
        } catch {}
      }

      if (notification?.id) {
        await notifee.cancelNotification(notification.id);
      }
    });

    // Create notification channel with high importance so heads-up banners work on Android
    notifee.createChannel({
      id: 'sofi_default',
      name: 'SOFi',
      importance: AndroidImportance.HIGH,
      sound: 'default',
      vibration: true,
    }).catch(() => {});

    // FCM — request permission, store token, wire message handlers
    setupNotifications().catch(() => {});

    return () => unsubNotifee();
  }, []);

  return (
    <>
      <AppNavigator />
      <SofiNotification />
    </>
  );
});

AppContent.displayName = 'AppContent';

const App: React.FC = () => (
  <Provider store={store}>
    <PersistGate loading={null} persistor={persistor}>
      <NavigationContainer ref={navigationRef}>
        <AppContent />
      </NavigationContainer>
    </PersistGate>
  </Provider>
);

export default React.memo(App);

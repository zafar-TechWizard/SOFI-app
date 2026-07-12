import { Platform } from 'react-native';

let ReactNativeHapticFeedback: any = null;
try {
  ReactNativeHapticFeedback = require('react-native-haptic-feedback').default;
} catch (e) {
  console.warn('react-native-haptic-feedback failed to load. The native module is likely missing. Restart your build.');
}

const options = {
  enableVibrateFallback: true,
  ignoreAndroidSystemSettings: false,
};

type HapticType =
  | 'impactLight'
  | 'impactMedium'
  | 'impactHeavy'
  | 'notificationSuccess'
  | 'notificationWarning'
  | 'notificationError';

/**
 * Triggers a haptic feedback safely.
 * Will fall back to standard vibration on unsupported Android devices.
 * 
 * @param type The type of haptic feedback to trigger (default: 'impactLight')
 */
export const triggerHaptic = (type: HapticType = 'impactLight') => {
  if (!ReactNativeHapticFeedback) {
    console.warn('RNHapticFeedback native module not linked yet. Restart your build.');
    return;
  }
  
  try {
    ReactNativeHapticFeedback.trigger(type, options);
  } catch (error) {
    // Fail silently if haptics aren't supported
  }
};

import React, { useEffect, useCallback } from 'react';
import { StyleSheet, Text, View, Platform, TouchableOpacity } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { selectNotification, hideNotification } from '../store/notificationSlice';
import { useTheme } from '../theme/useTheme';

const TYPE_COLORS = {
  success: '#10B981',
  info:    '#6366F1',
  warning: '#F59E0B',
} as const;

const TYPE_ICONS = {
  success: '✓',
  info:    '◆',
  warning: '▲',
} as const;

export const SofiNotification: React.FC = React.memo(() => {
  const dispatch = useAppDispatch();
  const { isVisible, title, message, type } = useAppSelector(selectNotification);
  const { colors: c, isDark, fonts } = useTheme();

  const translateY = useSharedValue(-120);
  const opacity    = useSharedValue(0);
  const scale      = useSharedValue(0.92);

  const dismiss = useCallback(() => dispatch(hideNotification()), [dispatch]);

  const hide = useCallback(() => {
    'worklet';
    translateY.value = withTiming(-120, { duration: 320 }, finished => {
      if (finished) runOnJS(dismiss)();
    });
    opacity.value = withTiming(0, { duration: 280 });
    scale.value   = withTiming(0.92, { duration: 280 });
  }, [translateY, opacity, scale, dismiss]);

  useEffect(() => {
    if (!isVisible) {
      translateY.value = -120;
      opacity.value = 0;
      scale.value = 0.92;
      return;
    }

    translateY.value = withSpring(0, { damping: 18, stiffness: 200 });
    opacity.value    = withTiming(1, { duration: 220 });
    scale.value      = withSpring(1, { damping: 18, stiffness: 200 });

    const t = setTimeout(() => hide(), 4000);
    return () => clearTimeout(t);
  }, [isVisible]);

  const animStyle = useAnimatedStyle(() => ({
    opacity:   opacity.value,
    transform: [{ translateY: translateY.value }, { scale: scale.value }],
  }));

  if (!isVisible) return null;

  const accentColor = TYPE_COLORS[type] ?? TYPE_COLORS.info;
  const icon        = TYPE_ICONS[type] ?? TYPE_ICONS.info;

  return (
    <Animated.View style={[styles.wrapper, animStyle]} pointerEvents="box-none">
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => hide()}
        style={[
          styles.toast,
          {
            backgroundColor: c.card,
            borderColor: c.border,
            shadowColor: c.shadow,
          },
        ]}
      >
        {/* Accent left rail */}
        <View style={[styles.rail, { backgroundColor: accentColor }]} />

        {/* Icon dot */}
        <View style={[styles.iconDot, { backgroundColor: accentColor + '20', borderColor: accentColor + '40' }]}>
          <Text style={[styles.iconText, { color: accentColor }]}>{icon}</Text>
        </View>

        {/* Text */}
        <View style={styles.textBlock}>
          <Text style={[styles.toastTitle, { color: c.textPrimary, fontFamily: fonts.display }]} numberOfLines={1}>
            {title}
          </Text>
          {message ? (
            <Text style={[styles.toastMessage, { color: c.textSecondary, fontFamily: fonts.sans }]} numberOfLines={2}>
              {message}
            </Text>
          ) : null}
        </View>

        {/* Dismiss x */}
        <View style={[styles.closeBtn, { borderColor: c.borderSubtle }]}>
          <Text style={[styles.closeX, { color: c.textTertiary }]}>✕</Text>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
});

SofiNotification.displayName = 'SofiNotification';

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 56 : 36,
    left: 16,
    right: 16,
    zIndex: 9999,
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
    gap: 12,
    paddingRight: 14,
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.18,
        shadowRadius: 24,
      },
      android: {
        elevation: 10,
      },
    }),
  },
  rail: {
    width: 4,
    alignSelf: 'stretch',
  },
  iconDot: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 14,
  },
  iconText: {
    fontSize: 12,
    fontWeight: '800',
  },
  textBlock: {
    flex: 1,
    gap: 3,
    paddingVertical: 14,
  },
  toastTitle: {
    fontSize: 15,
    fontWeight: '400',
    letterSpacing: -0.1,
  },
  toastMessage: {
    fontSize: 12,
    lineHeight: 17,
  },
  closeBtn: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeX: {
    fontSize: 9,
    fontWeight: '700',
    lineHeight: 11,
  },
});

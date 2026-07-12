import React, { useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import { useTheme } from '../../theme/useTheme';
import { AlertPayload } from '../../types/sdui';

const SEVERITY_COLOR: Record<AlertPayload['severity'], string> = {
  urgent:  '#F43F5E',
  warning: '#F59E0B',
  info:    '#6366F1',
};

interface Props {
  card: AlertPayload;
  onDismiss: () => void;
}

export const AlertCard: React.FC<Props> = ({ card, onDismiss }) => {
  const { colors: c, fonts } = useTheme();
  const accentColor = SEVERITY_COLOR[card.severity];

  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);
  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const animatedDismiss = useCallback(() => {
    'worklet';
    opacity.value = withTiming(0, { duration: 250 }, finished => {
      if (finished) runOnJS(onDismiss)();
    });
    scale.value = withTiming(0.95, { duration: 200 });
  }, [opacity, scale, onDismiss]);

  const onPressIn = useCallback(() => {
    scale.value = withSpring(0.975, { damping: 14, stiffness: 300 });
  }, [scale]);
  const onPressOut = useCallback(() => {
    scale.value = withSpring(1, { damping: 14, stiffness: 300 });
  }, [scale]);


  return (
    <Animated.View style={cardStyle}>
      <View
        style={[
          styles.card,
          {
            backgroundColor: c.card,
            borderColor: accentColor + (card.severity === 'urgent' ? '50' : '28'),
          },
        ]}
      >
        {/* Rail */}
        <View style={[styles.rail, { backgroundColor: accentColor }]} />

        <View style={styles.body}>
          {/* Top row */}
          <View style={styles.topRow}>
            <View style={[styles.badge, { backgroundColor: accentColor + '18' }]}>
              <Text style={[styles.badgeText, { color: accentColor, fontFamily: fonts.sans }]}>
                {card.severity.toUpperCase()}
              </Text>
            </View>
            <View style={{ flex: 1 }} />
            {/* Dismiss — urgent requires explicit tap; others auto-dismiss */}
            <TouchableOpacity
              onPressIn={onPressIn}
              onPressOut={onPressOut}
              onPress={() => animatedDismiss()}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            >
              <View style={[styles.closeBtn, { borderColor: c.borderSubtle }]}>
                <Text style={[styles.closeX, { color: c.textTertiary }]}>✕</Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* Title */}
          <Text style={[styles.title, { color: c.textPrimary, fontFamily: fonts.display }]}>{card.title}</Text>

          {/* Body */}
          {card.body ? (
            <Text style={[styles.body_text, { color: c.textSecondary, fontFamily: fonts.sans }]}>
              {card.body}
            </Text>
          ) : null}

          {/* Footer */}
          <Text style={[styles.footer, { color: c.textTertiary, fontFamily: fonts.sans }]}>
            tap × to dismiss
          </Text>
        </View>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    borderRadius: 16,
    borderWidth: 1,
    marginVertical: 8,
    overflow: 'hidden',
  },
  rail: { width: 3.5 },
  body: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 12,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  badge: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 5,
  },
  badgeText: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  title: {
    fontSize: 16,
    fontWeight: '400',
    letterSpacing: -0.2,
    lineHeight: 22,
  },
  body_text: {
    fontSize: 13.5,
    lineHeight: 21,
  },
  footer: {
    fontSize: 11,
    fontStyle: 'italic',
  },
  closeBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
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

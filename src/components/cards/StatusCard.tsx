import React, { useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { useTheme } from '../../theme/useTheme';
import { StatusPayload } from '../../types/sdui';

const RESULT_COLOR: Record<StatusPayload['result'], string> = {
  success: '#10B981',
  failed:  '#EF4444',
  partial: '#F59E0B',
};

const RESULT_ICON: Record<StatusPayload['result'], string> = {
  success: '✓',
  failed:  '✕',
  partial: '◑',
};

interface Props {
  card: StatusPayload;
  onDismiss: () => void;
}

function relativeTime(ms: number): string {
  const diff = Date.now() - ms;
  if (diff < 60_000) return 'just now';
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
  return new Date(ms).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export const StatusCard: React.FC<Props> = ({ card, onDismiss }) => {
  const { colors: c, fonts } = useTheme();
  const resultColor = RESULT_COLOR[card.result];
  const resultIcon = RESULT_ICON[card.result];

  const scale = useSharedValue(1);
  const cardStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const onPressIn = useCallback(() => {
    scale.value = withSpring(0.975, { damping: 14, stiffness: 280 });
  }, [scale]);
  const onPressOut = useCallback(() => {
    scale.value = withSpring(1, { damping: 14, stiffness: 280 });
  }, [scale]);

  return (
    <Animated.View style={cardStyle}>
      <View style={[styles.card, { backgroundColor: c.card, borderColor: c.border }]}>
        {/* Rail */}
        <View style={[styles.rail, { backgroundColor: resultColor }]} />

        <View style={styles.body}>
          {/* Top row */}
          <View style={styles.topRow}>
            {/* Result icon */}
            <View style={[styles.iconBox, { backgroundColor: resultColor + '18', borderColor: resultColor + '28' }]}>
              <Text style={[styles.iconText, { color: resultColor, fontFamily: fonts.sans }]}>{resultIcon}</Text>
            </View>
            <View style={[styles.badge, { backgroundColor: '#818CF818' }]}>
              <Text style={[styles.badgeText, { color: '#818CF8', fontFamily: fonts.sans }]}>STA</Text>
            </View>
            <View style={{ flex: 1 }} />
            <TouchableOpacity
              onPress={onDismiss}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            >
              <View style={[styles.closeBtn, { borderColor: c.borderSubtle }]}>
                <Text style={[styles.closeX, { color: c.textTertiary }]}>✕</Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* Title */}
          <Text style={[styles.title, { color: c.textPrimary, fontFamily: fonts.display }]}>{card.title}</Text>

          {/* Summary */}
          <Text style={[styles.summary, { color: resultColor + 'CC', fontFamily: fonts.sans }]} numberOfLines={3}>
            {card.summary}
          </Text>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={[styles.result, { color: resultColor, fontFamily: fonts.sans }]}>{card.result}</Text>
            <Text style={[styles.metaDot, { color: c.textTertiary, fontFamily: fonts.sans }]}>·</Text>
            <Text style={[styles.time, { color: c.textTertiary, fontFamily: fonts.sans }]}>
              {relativeTime(card.created_at)}
            </Text>
          </View>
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
    gap: 10,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBox: {
    width: 28,
    height: 28,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: {
    fontSize: 13,
    fontWeight: '800',
    lineHeight: 15,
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
  summary: {
    fontSize: 13.5,
    lineHeight: 21,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  result: {
    fontSize: 11.5,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  metaDot: {
    fontSize: 11,
  },
  time: {
    fontSize: 11.5,
    fontWeight: '500',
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

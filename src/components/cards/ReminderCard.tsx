import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import notifee, { TriggerType, AndroidImportance } from '@notifee/react-native';
import { useTheme } from '../../theme/useTheme';
import { ReminderCardPayload } from '../../types/sdui';
import { triggerHaptic } from '../../utils/haptics';

const ACCENT = '#F59E0B';
const OVERDUE = '#EF4444';

interface Props {
  card: ReminderCardPayload;
  onAcknowledge: () => void;
}

function formatCountdown(ms: number): string {
  if (ms <= 0) return 'OVERDUE';
  const secs = Math.floor(ms / 1000);
  const mins = Math.floor(secs / 60);
  const hours = Math.floor(mins / 60);
  if (hours > 0) return `${hours}h ${mins % 60}m remaining`;
  if (mins > 0) return `${mins}m ${secs % 60}s remaining`;
  return `${secs}s remaining`;
}

const notifId = (cardId: string) => `reminder-${cardId}`;

export const ReminderCard: React.FC<Props> = ({ card, onAcknowledge }) => {
  const { colors: c, fonts } = useTheme();
  const [remaining, setRemaining] = useState(card.due_at - Date.now());
  const isOverdue = remaining <= 0;
  const accentColor = isOverdue ? OVERDUE : ACCENT;

  // Countdown ticker
  useEffect(() => {
    const interval = setInterval(() => {
      setRemaining(card.due_at - Date.now());
    }, 1000);
    return () => clearInterval(interval);
  }, [card.due_at]);

  // Schedule a native alarm at due_at — fires even when app is closed
  useEffect(() => {
    if (card.due_at <= Date.now()) return;

    notifee
      .createTriggerNotification(
        {
          id: notifId(card.id),
          title: `Reminder: ${card.title}`,
          body: card.body ?? 'Your reminder is due.',
          data: {
            card_json: JSON.stringify(card),
          },
          android: {
            channelId: 'sofi_default',
            importance: AndroidImportance.HIGH,
            pressAction: { id: 'default' },
          },
        },
        {
          type: TriggerType.TIMESTAMP,
          timestamp: card.due_at,
        },
      )
      .catch(() => {});

    return () => {
      notifee.cancelTriggerNotification(notifId(card.id)).catch(() => {});
    };
  }, [card.id, card.due_at, card.title, card.body]);

  // Cancel the scheduled alarm when user acknowledges
  const handleAcknowledge = useCallback(async () => {
    triggerHaptic('impactLight');
    await notifee.cancelTriggerNotification(notifId(card.id)).catch(() => {});
    onAcknowledge();
  }, [card.id, onAcknowledge]);

  const scale = useSharedValue(1);
  const btnStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const onPressIn = useCallback(() => {
    scale.value = withSpring(0.97, { damping: 14, stiffness: 300 });
  }, [scale]);
  const onPressOut = useCallback(() => {
    scale.value = withSpring(1, { damping: 14, stiffness: 300 });
  }, [scale]);

  return (
    <View style={[styles.card, { backgroundColor: c.card, borderColor: isOverdue ? OVERDUE + '40' : c.border }]}>
      <View style={[styles.rail, { backgroundColor: accentColor }]} />

      <View style={styles.body}>
        <View style={styles.topRow}>
          <View style={[styles.badge, { backgroundColor: accentColor + '18' }]}>
            <Text style={[styles.badgeText, { color: accentColor, fontFamily: fonts.sans }]}>REMINDER</Text>
          </View>
          <View style={[styles.timerPill, { backgroundColor: accentColor + '12', borderColor: accentColor + '30' }]}>
            <Text style={[styles.timerText, { color: accentColor, fontFamily: fonts.sans }]}>
              {formatCountdown(remaining)}
            </Text>
          </View>
        </View>

        <Text style={[styles.title, { color: c.textPrimary, fontFamily: fonts.display }]}>{card.title}</Text>

        {card.body ? (
          <Text style={[styles.body_text, { color: c.textSecondary, fontFamily: fonts.sans }]} numberOfLines={3}>
            {card.body}
          </Text>
        ) : null}

        <Animated.View style={btnStyle}>
          <TouchableOpacity
            activeOpacity={1}
            onPressIn={onPressIn}
            onPressOut={onPressOut}
            onPress={handleAcknowledge}
            style={[
              styles.ackBtn,
              {
                backgroundColor: isOverdue ? OVERDUE + '15' : ACCENT + '12',
                borderColor: accentColor + '35',
              },
            ]}
          >
            <Text style={[styles.ackText, { color: accentColor, fontFamily: fonts.sans }]}>
              {isOverdue ? 'Mark done' : 'Acknowledge'}
            </Text>
          </TouchableOpacity>
        </Animated.View>

        <Text style={[styles.pinned, { color: c.textTertiary, fontFamily: fonts.sans }]}>pinned · alarm scheduled</Text>
      </View>
    </View>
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
  timerPill: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 20,
    borderWidth: 1,
  },
  timerText: {
    fontSize: 11,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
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
  ackBtn: {
    alignSelf: 'flex-start',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  ackText: {
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.1,
  },
  pinned: {
    fontSize: 11,
    fontStyle: 'italic',
  },
});

import React, { useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { useTheme } from '../../theme/useTheme';
import { FileCardPayload } from '../../types/sdui';
import { MainNavigationProp } from '../../navigation/types';

interface Props {
  card: FileCardPayload;
  onDismiss: () => void;
}

function relativeTime(ms: number): string {
  const diff = Date.now() - ms;
  if (diff < 60_000) return 'just now';
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
  return new Date(ms).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export const TextCard: React.FC<Props> = ({ card, onDismiss }) => {
  const { colors: c, fonts } = useTheme();
  const navigation = useNavigation<MainNavigationProp>();

  const scale = useSharedValue(1);
  const cardStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const onPressIn = useCallback(() => {
    scale.value = withSpring(0.975, { damping: 14, stiffness: 280 });
  }, [scale]);
  const onPressOut = useCallback(() => {
    scale.value = withSpring(1, { damping: 14, stiffness: 280 });
  }, [scale]);

  const preview = card.content?.trim().slice(0, 130) ?? '';
  const hasMore = card.content && card.content.length > 130;

  const lineCount = card.content ? card.content.trim().split('\n').length : 0;
  const lineLabel = lineCount > 1 ? `${lineCount} lines` : null;

  return (
    <Animated.View style={cardStyle}>
      <TouchableOpacity
        activeOpacity={1}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        onPress={() => navigation.navigate('CardDetail', { card })}
        style={[styles.card, { backgroundColor: c.card, borderColor: c.border }]}
      >
        {/* Left accent */}
        <View style={[styles.accent, { backgroundColor: c.accent }]} />

        <View style={styles.body}>
          {/* Top row */}
          <View style={styles.topRow}>
            <View style={[styles.badge, { backgroundColor: c.accent + '1A' }]}>
              <Text style={[styles.badgeText, { color: c.accent, fontFamily: fonts.sans }]}>TXT</Text>
            </View>
            <Text style={[styles.title, { color: c.textPrimary, fontFamily: fonts.display }]} numberOfLines={1}>
              {card.title}
            </Text>
            <TouchableOpacity
              onPress={onDismiss}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            >
              <View style={[styles.dismissIcon, { backgroundColor: c.surface, borderColor: c.border }]}>
                <Text style={[styles.dismissX, { color: c.textTertiary }]}>✕</Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* Preview — monospace snippet */}
          {preview ? (
            <View style={[styles.previewBox, { backgroundColor: c.surface, borderColor: c.borderSubtle }]}>
              <Text
                style={[styles.previewText, { color: c.textSecondary, fontFamily: fonts.monospace }]}
                numberOfLines={2}
              >
                {preview}{hasMore ? '…' : ''}
              </Text>
            </View>
          ) : null}

          {/* Footer */}
          <View style={styles.footer}>
            {lineLabel ? (
              <Text style={[styles.meta, { color: c.textTertiary, fontFamily: fonts.sans }]}>{lineLabel}</Text>
            ) : null}
            {lineLabel ? <Text style={[styles.metaDot, { color: c.textTertiary, fontFamily: fonts.sans }]}>·</Text> : null}
            <Text style={[styles.meta, { color: c.textTertiary, fontFamily: fonts.sans }]}>
              {relativeTime(card.created_at)}
            </Text>
            <View style={styles.footerSpacer} />
            <Text style={[styles.tapHint, { color: c.accent, fontFamily: fonts.sans }]}>open →</Text>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    borderRadius: 16,
    borderWidth: 1,
    marginVertical: 5,
    overflow: 'hidden',
  },
  accent: {
    width: 3.5,
  },
  body: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 13,
    gap: 8,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  badge: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  title: {
    flex: 1,
    fontSize: 16,
    fontWeight: '400',
    letterSpacing: -0.2,
  },
  dismissIcon: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dismissX: {
    fontSize: 9,
    fontWeight: '700',
    lineHeight: 11,
  },
  previewBox: {
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  previewText: {
    fontSize: 12,
    lineHeight: 18,
    letterSpacing: 0,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  meta: {
    fontSize: 11,
    fontWeight: '500',
  },
  metaDot: {
    fontSize: 11,
  },
  footerSpacer: {
    flex: 1,
  },
  tapHint: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});

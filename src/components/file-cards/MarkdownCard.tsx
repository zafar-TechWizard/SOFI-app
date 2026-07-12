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

function readingTime(content: string): string {
  const words = content.trim().split(/\s+/).length;
  const min = Math.max(1, Math.round(words / 200));
  return `${min} min read`;
}

function stripMarkdown(text: string): string {
  return text
    .replace(/#{1,6}\s+/g, '')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/\*(.+?)\*/g, '$1')
    .replace(/`{1,3}[^`]*`{1,3}/g, '')
    .replace(/\[(.+?)\]\(.+?\)/g, '$1')
    .replace(/^\s*[-*>]\s/gm, '')
    .replace(/\n+/g, ' ')
    .trim();
}

export const MarkdownCard: React.FC<Props> = ({ card, onDismiss }) => {
  const { colors: c, isDark, fonts } = useTheme();
  const navigation = useNavigation<MainNavigationProp>();

  const scale = useSharedValue(1);
  const cardStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const onPressIn = useCallback(() => {
    scale.value = withSpring(0.975, { damping: 14, stiffness: 280 });
  }, [scale]);
  const onPressOut = useCallback(() => {
    scale.value = withSpring(1, { damping: 14, stiffness: 280 });
  }, [scale]);

  const preview = card.content ? stripMarkdown(card.content).slice(0, 130) : '';
  const hasMore = card.content && card.content.length > 130;
  const estRead = card.content ? readingTime(card.content) : null;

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
        <View style={[styles.accent, { backgroundColor: c.primary }]} />

        <View style={styles.body}>
          {/* Top row */}
          <View style={styles.topRow}>
            <View style={[styles.badge, { backgroundColor: c.primary + '1A' }]}>
              <Text style={[styles.badgeText, { color: c.primary, fontFamily: fonts.sans }]}>MD</Text>
            </View>
            <Text style={[styles.title, { color: c.textPrimary, fontFamily: fonts.display }]} numberOfLines={1}>
              {card.title}
            </Text>
            <TouchableOpacity
              onPress={onDismiss}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              style={styles.dismissTap}
            >
              <View style={[styles.dismissIcon, { backgroundColor: c.surface, borderColor: c.border }]}>
                <Text style={[styles.dismissX, { color: c.textTertiary }]}>✕</Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* Preview */}
          {preview ? (
            <Text style={[styles.preview, { color: c.textSecondary, fontFamily: fonts.sans }]} numberOfLines={2}>
              {preview}{hasMore ? '…' : ''}
            </Text>
          ) : null}

          {/* Footer */}
          <View style={styles.footer}>
            {estRead ? (
              <Text style={[styles.meta, { color: c.textTertiary, fontFamily: fonts.sans }]}>{estRead}</Text>
            ) : null}
            <Text style={[styles.metaDot, { color: c.textTertiary, fontFamily: fonts.sans }]}>·</Text>
            <Text style={[styles.meta, { color: c.textTertiary, fontFamily: fonts.sans }]}>
              {relativeTime(card.created_at)}
            </Text>
            <View style={styles.footerSpacer} />
            <Text style={[styles.tapHint, { color: c.primary, fontFamily: fonts.sans }]}>open →</Text>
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
    marginVertical: 8,
    overflow: 'hidden',
  },
  accent: {
    width: 3.5,
  },
  body: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 10,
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
  dismissTap: {
    padding: 2,
  },
  dismissIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dismissX: {
    fontSize: 9,
    fontWeight: '700',
    lineHeight: 11,
  },
  preview: {
    fontSize: 13.5,
    lineHeight: 21,
    letterSpacing: 0.1,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  meta: {
    fontSize: 12,
    fontWeight: '500',
  },
  metaDot: {
    fontSize: 12,
  },
  footerSpacer: {
    flex: 1,
  },
  tapHint: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});

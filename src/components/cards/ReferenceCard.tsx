import React, { useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Linking, Alert } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { useTheme } from '../../theme/useTheme';
import { ReferencePayload } from '../../types/sdui';

const ACCENT = '#34D399';

interface Props {
  card: ReferencePayload;
  onDismiss: () => void;
}

function extractDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

export const ReferenceCard: React.FC<Props> = ({ card, onDismiss }) => {
  const { colors: c, fonts } = useTheme();
  const domain = card.domain ?? extractDomain(card.url);

  const scale = useSharedValue(1);
  const cardStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const onPressIn = useCallback(() => {
    scale.value = withSpring(0.975, { damping: 14, stiffness: 280 });
  }, [scale]);
  const onPressOut = useCallback(() => {
    scale.value = withSpring(1, { damping: 14, stiffness: 280 });
  }, [scale]);

  const handleOpen = useCallback(async () => {
    const canOpen = await Linking.canOpenURL(card.url).catch(() => false);
    if (canOpen) {
      await Linking.openURL(card.url);
    } else {
      Alert.alert('Cannot open URL', card.url);
    }
  }, [card.url]);

  return (
    <Animated.View style={cardStyle}>
      <TouchableOpacity
        activeOpacity={1}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        onPress={handleOpen}
        style={[styles.card, { backgroundColor: c.card, borderColor: c.border }]}
      >
        {/* Rail */}
        <View style={[styles.rail, { backgroundColor: ACCENT }]} />

        <View style={styles.body}>
          {/* Top row */}
          <View style={styles.topRow}>
            <View style={[styles.badge, { backgroundColor: ACCENT + '18' }]}>
              <Text style={[styles.badgeText, { color: ACCENT, fontFamily: fonts.sans }]}>REF</Text>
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
          <Text style={[styles.title, { color: c.textPrimary, fontFamily: fonts.display }]} numberOfLines={2}>
            {card.title}
          </Text>

          {/* Description */}
          {card.description ? (
            <Text style={[styles.desc, { color: c.textSecondary, fontFamily: fonts.sans }]} numberOfLines={2}>
              {card.description}
            </Text>
          ) : null}

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={[styles.domain, { color: c.textTertiary, fontFamily: fonts.sans }]}>{domain}</Text>
            <View style={{ flex: 1 }} />
            <Text style={[styles.openHint, { color: ACCENT, fontFamily: fonts.sans }]}>open ↗</Text>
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
  desc: {
    fontSize: 13.5,
    lineHeight: 21,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  domain: {
    fontSize: 11.5,
    fontWeight: '500',
    fontFamily: 'monospace',
  },
  openHint: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.3,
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

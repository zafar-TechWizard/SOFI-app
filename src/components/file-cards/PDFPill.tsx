import React, { useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Linking, Alert } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { useTheme } from '../../theme/useTheme';
import { FileCardPayload } from '../../types/sdui';

const PDF_COLOR = '#EF4444';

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

function formatSize(bytes?: number): string {
  if (!bytes) return '';
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const PDFPill: React.FC<Props> = ({ card, onDismiss }) => {
  const { colors: c, fonts } = useTheme();

  const scale = useSharedValue(1);
  const pillStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const onPressIn = useCallback(() => {
    scale.value = withSpring(0.97, { damping: 14, stiffness: 300 });
  }, [scale]);
  const onPressOut = useCallback(() => {
    scale.value = withSpring(1, { damping: 14, stiffness: 300 });
  }, [scale]);

  const handleOpen = async () => {
    if (!card.storage_url) {
      Alert.alert('Unavailable', 'PDF URL is not available.');
      return;
    }
    const viewerUrl = `https://docs.google.com/viewer?url=${encodeURIComponent(card.storage_url)}`;
    const canOpen = await Linking.canOpenURL(viewerUrl).catch(() => false);
    if (canOpen) {
      await Linking.openURL(viewerUrl);
    } else {
      await Linking.openURL(card.storage_url).catch(() =>
        Alert.alert('Cannot open', 'No app available to view this PDF.')
      );
    }
  };

  const sizeLabel = formatSize(card.file_size_bytes);

  return (
    <Animated.View style={pillStyle}>
      <TouchableOpacity
        activeOpacity={1}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        onPress={handleOpen}
        style={[styles.pill, { backgroundColor: c.card, borderColor: c.border }]}
      >
        {/* Left accent bar */}
        <View style={[styles.accent, { backgroundColor: PDF_COLOR }]} />

        {/* PDF icon box */}
        <View style={[styles.iconBox, { backgroundColor: PDF_COLOR + '18', borderColor: PDF_COLOR + '30' }]}>
          <Text style={[styles.iconText, { color: PDF_COLOR, fontFamily: fonts.sans }]}>PDF</Text>
        </View>

        {/* Info */}
        <View style={styles.info}>
          <Text style={[styles.title, { color: c.textPrimary, fontFamily: fonts.display }]} numberOfLines={1}>
            {card.title}
          </Text>
          <View style={styles.metaRow}>
            {sizeLabel ? (
              <Text style={[styles.meta, { color: c.textTertiary, fontFamily: fonts.sans }]}>{sizeLabel}</Text>
            ) : null}
            {sizeLabel ? (
              <Text style={[styles.metaDot, { color: c.textTertiary, fontFamily: fonts.sans }]}>·</Text>
            ) : null}
            <Text style={[styles.meta, { color: c.textTertiary, fontFamily: fonts.sans }]}>
              {relativeTime(card.created_at)}
            </Text>
            <View style={{ flex: 1 }} />
            <Text style={[styles.openHint, { color: PDF_COLOR, fontFamily: fonts.sans }]}>Drive ↗</Text>
          </View>
        </View>

        {/* Dismiss */}
        <TouchableOpacity
          onPress={onDismiss}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        >
          <View style={[styles.dismissIcon, { backgroundColor: c.surface, borderColor: c.border }]}>
            <Text style={[styles.dismissX, { color: c.textTertiary }]}>✕</Text>
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    marginVertical: 5,
    paddingRight: 14,
    overflow: 'hidden',
    gap: 12,
  },
  accent: {
    width: 3.5,
    alignSelf: 'stretch',
  },
  iconBox: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    marginLeft: 4,
    marginVertical: 12,
  },
  iconText: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1,
  },
  info: {
    flex: 1,
    gap: 4,
    paddingVertical: 13,
  },
  title: {
    fontSize: 16,
    fontWeight: '400',
    letterSpacing: -0.2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  meta: {
    fontSize: 11,
    fontWeight: '500',
  },
  metaDot: {
    fontSize: 11,
  },
  openHint: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.3,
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
});

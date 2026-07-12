import React, { useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Linking,
  Alert,
  StatusBar,
  SafeAreaView,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { useMarkdown } from 'react-native-marked';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTheme } from '../theme/useTheme';
import { CardDetailRouteProp } from '../navigation/types';

const PDF_COLOR = '#EF4444';

function formatSize(bytes?: number): string {
  if (!bytes) return '';
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function readingTime(content: string): string {
  const words = content.trim().split(/\s+/).length;
  const min = Math.max(1, Math.round(words / 200));
  return min === 1 ? '~1 min' : `~${min} min`;
}

function formatDate(ms: number): string {
  return new Date(ms).toLocaleString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const CardDetailScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute<CardDetailRouteProp>();
  const { card } = route.params;
  const { colors: c, isDark, fonts } = useTheme();
  const { width } = useWindowDimensions();

  const colorScheme = isDark ? 'dark' : 'light';
  const mdElements = useMarkdown(
    card.subtype === 'markdown' && card.content ? card.content : '',
    {
      colorScheme,
      theme: {
        colors: {
          background: 'transparent',
          text: c.textPrimary,
          link: c.primary,
          border: c.border,
          code: isDark ? '#0d1117' : '#F6F8FA',
        },
      },
    }
  );

  // PDF: auto-open in Google Drive viewer, then pop back
  useEffect(() => {
    if (card.subtype === 'pdf' && card.storage_url) {
      const url = `https://docs.google.com/viewer?url=${encodeURIComponent(card.storage_url)}`;
      Linking.openURL(url).catch(() =>
        Linking.openURL(card.storage_url!).catch(() =>
          Alert.alert('Cannot open', 'No PDF viewer available.')
        )
      );
      navigation.goBack();
    }
  }, []);

  const handleBack = useCallback(() => navigation.goBack(), [navigation]);

  const subtypeColor =
    card.subtype === 'pdf' ? PDF_COLOR :
    card.subtype === 'markdown' ? c.primary : c.accent;

  const subtypeLabel = card.subtype.toUpperCase();

  const estRead = card.content && card.subtype === 'markdown'
    ? readingTime(card.content)
    : null;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: c.background }]}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={c.background}
      />

      {/* ── Header ─────────────────────────────────────────────────────── */}
      <Animated.View
        entering={FadeIn.duration(200)}
        style={[styles.header, { borderBottomColor: c.border, backgroundColor: c.background }]}
      >
        <TouchableOpacity onPress={handleBack} style={styles.backBtn} activeOpacity={0.7}>
          <View style={[styles.backIconWrap, { backgroundColor: c.surface, borderColor: c.border }]}>
            <Text style={[styles.backArrow, { color: c.textSecondary }]}>←</Text>
          </View>
        </TouchableOpacity>

        <View style={styles.headerMid}>
          <View style={[styles.subtypeBadge, { backgroundColor: subtypeColor + '18' }]}>
            <Text style={[styles.subtypeText, { color: subtypeColor, fontFamily: fonts.sans }]}>{subtypeLabel}</Text>
          </View>
          <Text style={[styles.headerTitle, { color: c.textPrimary, fontFamily: fonts.display }]} numberOfLines={1}>
            {card.title}
          </Text>
        </View>
      </Animated.View>

      {/* ── Meta bar ───────────────────────────────────────────────────── */}
      <Animated.View
        entering={FadeIn.delay(60).duration(200)}
        style={[styles.metaBar, { backgroundColor: c.surface, borderBottomColor: c.border }]}
      >
        <Text style={[styles.metaItem, { color: c.textTertiary, fontFamily: fonts.sans }]}>
          {formatDate(card.created_at)}
        </Text>
        {card.file_size_bytes ? (
          <>
            <View style={[styles.metaSep, { backgroundColor: c.border }]} />
            <Text style={[styles.metaItem, { color: c.textTertiary, fontFamily: fonts.sans }]}>
              {formatSize(card.file_size_bytes)}
            </Text>
          </>
        ) : null}
        {estRead ? (
          <>
            <View style={[styles.metaSep, { backgroundColor: c.border }]} />
            <Text style={[styles.metaItem, { color: c.primary, fontFamily: fonts.sans }]}>{estRead} read</Text>
          </>
        ) : null}
      </Animated.View>

      {/* ── Content ────────────────────────────────────────────────────── */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { width: '100%', maxWidth: 800, alignSelf: 'center' }]}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInDown.delay(100).duration(350)}>
          {card.subtype === 'markdown' && card.content ? (
            <React.Fragment>{mdElements}</React.Fragment>
          ) : card.subtype === 'text' && card.content ? (
            <View style={[styles.textContainer, { backgroundColor: c.surface, borderColor: c.border }]}>
              <Text style={[styles.plainText, { color: c.textPrimary, fontFamily: fonts.monospace }]}>
                {card.content}
              </Text>
            </View>
          ) : card.subtype === 'pdf' ? (
            <View style={styles.pdfState}>
              <View style={[styles.pdfIconBox, { backgroundColor: PDF_COLOR + '12', borderColor: PDF_COLOR + '25' }]}>
                <Text style={[styles.pdfIconText, { color: PDF_COLOR, fontFamily: fonts.sans }]}>PDF</Text>
              </View>
              <Text style={[styles.pdfMessage, { color: c.textSecondary, fontFamily: fonts.sans }]}>
                Opening in Google Drive…
              </Text>
            </View>
          ) : (
            <Text style={[styles.emptyMsg, { color: c.textTertiary, fontFamily: fonts.sans }]}>
              No content available.
            </Text>
          )}
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderBottomWidth: 1,
    gap: 12,
  },
  backBtn: {
    padding: 2,
  },
  backIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backArrow: {
    fontSize: 17,
    fontWeight: '600',
    lineHeight: 20,
  },
  headerMid: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    overflow: 'hidden',
  },
  subtypeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  subtypeText: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1,
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '400',
    letterSpacing: -0.3,
  },

  // Meta bar
  metaBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderBottomWidth: 1,
    gap: 10,
  },
  metaItem: {
    fontSize: 11,
    fontWeight: '500',
  },
  metaSep: {
    width: 1,
    height: 12,
  },

  // Content scroll
  scroll: { flex: 1 },
  scrollContent: {
    padding: 22,
    paddingBottom: 60,
  },

  // Plain text
  textContainer: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 18,
  },
  plainText: {
    fontFamily: 'monospace',
    fontSize: 14,
    lineHeight: 23,
    letterSpacing: 0,
  },

  // PDF redirect state
  pdfState: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 80,
    gap: 16,
  },
  pdfIconBox: {
    width: 72,
    height: 72,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pdfIconText: {
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 2,
  },
  pdfMessage: {
    fontSize: 15,
    fontWeight: '500',
  },

  // Empty
  emptyMsg: {
    fontSize: 15,
    textAlign: 'center',
    paddingTop: 60,
  },
});

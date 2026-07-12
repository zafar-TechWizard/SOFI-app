import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  StatusBar,
  useWindowDimensions,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withRepeat,
  withSequence,
  FadeIn,
  FadeInDown,
  FadeInUp,
} from 'react-native-reanimated';
import { useTheme } from '../../theme/useTheme';
import { useOutbox } from '../../hooks/useOutbox';
import { FileCardRenderer } from '../../components/file-cards/FileCardRenderer';
import { SettingsScreen } from '../settings/SettingsScreen';
import { triggerHaptic } from '../../utils/haptics';

// ── Relative time ──────────────────────────────────────────────────────────────

function relativeTime(ms: number): string {
  const diff = Date.now() - ms;
  if (diff < 60_000) return 'just now';
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
  return new Date(ms).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

// ── Pulse dot ─────────────────────────────────────────────────────────────────

const PulseDot: React.FC<{ color: string }> = React.memo(({ color }) => {
  const ring = useSharedValue(0.6);
  const ringOpacity = useSharedValue(0.6);

  useEffect(() => {
    ring.value = withRepeat(
      withSequence(withTiming(1.8, { duration: 1200 }), withTiming(0.6, { duration: 800 })),
      -1,
      false,
    );
    ringOpacity.value = withRepeat(
      withSequence(withTiming(0, { duration: 1200 }), withTiming(0.6, { duration: 0 })),
      -1,
      false,
    );
  }, [ring, ringOpacity]);

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: ring.value }],
    opacity: ringOpacity.value,
  }));

  return (
    <View style={styles.dotWrapper}>
      <Animated.View style={[styles.dotRing, { borderColor: color }, ringStyle]} />
      <View style={[styles.dot, { backgroundColor: color }]} />
    </View>
  );
});

PulseDot.displayName = 'PulseDot';

// ── Empty state ────────────────────────────────────────────────────────────────

const EmptyState: React.FC<{ colors: any; fonts: any }> = React.memo(({ colors: c, fonts }) => {
  const breathe = useSharedValue(1);

  useEffect(() => {
    breathe.value = withRepeat(
      withSequence(withTiming(1.06, { duration: 3000 }), withTiming(1, { duration: 3000 })),
      -1,
      false,
    );
  }, [breathe]);

  const breatheStyle = useAnimatedStyle(() => ({
    transform: [{ scale: breathe.value }],
  }));

  return (
    <Animated.View entering={FadeIn.delay(200).duration(600)} style={styles.emptyOuter}>
      {/* Sonar rings */}
      <Animated.View style={breatheStyle}>
        <View style={[styles.ring3, { borderColor: c.primary + '0C' }]} />
        <View style={[styles.ring2, { borderColor: c.primary + '18' }]} />
        <View style={[styles.ring1, { borderColor: c.primary + '28' }]} />
        <View style={[styles.ringCenter, { borderColor: c.primary + '45', backgroundColor: c.primary + '08' }]}>
          <Text style={[styles.emptyWordmark, { color: c.primary, fontFamily: fonts.display }]}>sofi</Text>
        </View>
      </Animated.View>

      <View style={styles.emptyTextBlock}>
        <Text style={[styles.emptyTitle, { color: c.textPrimary, fontFamily: fonts.display }]}>Nothing new.</Text>
        <Text style={[styles.emptyBody, { color: c.textSecondary, fontFamily: fonts.sans }]}>
          SOFi will reach you here{'\n'}when it matters.
        </Text>
      </View>
    </Animated.View>
  );
});

EmptyState.displayName = 'EmptyState';

// ── Main screen ────────────────────────────────────────────────────────────────

export const MainScreen: React.FC = React.memo(() => {
  const { colors: c, isDark, fonts, spacing } = useTheme();
  const { width } = useWindowDimensions();
  const [showSettings, setShowSettings] = useState(false);

  const { cards, dismiss, isLoaded } = useOutbox();

  // Sort newest first
  const sortedCards = [...cards].sort((a, b) => b.created_at - a.created_at);

  const settingsBtnScale = useSharedValue(1);
  const settingsBtnStyle = useAnimatedStyle(() => ({
    transform: [{ scale: settingsBtnScale.value }],
  }));

  const onSettingsPressIn = useCallback(() => {
    triggerHaptic('impactLight');
    settingsBtnScale.value = withSpring(0.88, { damping: 12, stiffness: 300 });
  }, [settingsBtnScale]);

  const onSettingsPressOut = useCallback(() => {
    settingsBtnScale.value = withSpring(1, { damping: 12, stiffness: 300 });
  }, [settingsBtnScale]);

  if (showSettings) {
    return (
      <Animated.View entering={FadeIn.duration(250)} style={{ flex: 1 }}>
        <SettingsScreen onBack={() => setShowSettings(false)} />
      </Animated.View>
    );
  }

  // Calculate masonry grid columns based on screen width
  const numColumns = width >= 1024 ? 3 : width >= 768 ? 2 : 1;
  const contentMaxWidth = width >= 1024 ? 1200 : '100%';

  const columns = Array.from({ length: numColumns }, () => [] as typeof sortedCards);
  sortedCards.forEach((card, i) => {
    columns[i % numColumns].push(card);
  });

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: c.background }]}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={c.background}
      />

      {/* ── Header ─────────────────────────────────────────────────────── */}
      <View style={[styles.header, { borderBottomColor: c.border }]}>
        {/* Wordmark with premium aesthetic */}
        <View style={styles.headerLeft}>
          <View style={styles.wordmarkContainer}>
            <Text style={[styles.wordmarkIcon, { color: c.textPrimary }]}>✦</Text>
            <Text style={[styles.wordmark, { color: c.textPrimary, fontFamily: fonts.display }]}>sofi</Text>
          </View>
        </View>

        {/* Connection indicator */}
        <View style={styles.statusPill}>
          <PulseDot color={isLoaded ? c.success : c.textTertiary} />
          <Text style={[styles.statusLabel, { color: isLoaded ? c.success : c.textTertiary, fontFamily: fonts.sans }]}>
            {isLoaded ? 'connected' : 'connecting'}
          </Text>
        </View>

        {/* Settings button */}
        <Animated.View style={settingsBtnStyle}>
          <TouchableOpacity
            onPressIn={onSettingsPressIn}
            onPressOut={onSettingsPressOut}
            onPress={() => setShowSettings(true)}
            style={[styles.settingsBtn, { backgroundColor: c.surface, borderColor: c.border }]}
            activeOpacity={1}
            accessibilityLabel="Settings"
          >
            <SettingsIcon color={c.textSecondary} />
          </TouchableOpacity>
        </Animated.View>
      </View>

      {/* ── Content ────────────────────────────────────────────────────── */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingHorizontal: width >= 768 ? 32 : 18 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ width: '100%', maxWidth: contentMaxWidth, alignSelf: 'center' }}>
          {!isLoaded ? (
            // Skeleton loader while Firebase connects
            <View style={styles.loadingOuter}>
              {[0, 1, 2].map(i => (
                <Animated.View
                  key={i}
                  entering={FadeIn.delay(i * 120).duration(400)}
                  style={[styles.skeleton, { backgroundColor: c.surface, borderColor: c.border }]}
                />
              ))}
            </View>
          ) : sortedCards.length === 0 ? (
            <EmptyState colors={c} fonts={fonts} />
          ) : (
            <Animated.View entering={FadeInUp.duration(400)}>
              {/* Section label */}
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionLabel, { color: c.textTertiary, fontFamily: fonts.sans }]}>
                  DELIVERED TO YOU
                </Text>
                <View style={[styles.sectionLine, { backgroundColor: c.border }]} />
                <Text style={[styles.sectionCount, { color: c.textTertiary, fontFamily: fonts.sans }]}>
                  {sortedCards.length}
                </Text>
              </View>

              {/* Cards Grid (Masonry approach) */}
              <View style={styles.gridContainer}>
                {columns.map((col, colIdx) => (
                  <View key={colIdx} style={styles.gridColumn}>
                    {col.map((card, idx) => (
                      <Animated.View
                        key={card.id}
                        entering={FadeInDown.delay((colIdx * col.length + idx) * 60).duration(350).springify()}
                      >
                        <FileCardRenderer card={card} onDismiss={dismiss} />
                      </Animated.View>
                    ))}
                  </View>
                ))}
              </View>

              {/* Footer breathing room */}
              <View style={{ height: spacing.section }} />
            </Animated.View>
          )}
        </View>
      </ScrollView>

      {/* ── Bottom rule ────────────────────────────────────────────────── */}
      <View style={[styles.footer, { borderTopColor: c.borderSubtle, backgroundColor: c.background }]}>
        <View style={[styles.footerDot, { backgroundColor: c.primary + '60' }]} />
        <Text style={[styles.footerLabel, { color: c.textTertiary, fontFamily: fonts.sans }]}>
          personal intelligence layer
        </Text>
        <View style={[styles.footerDot, { backgroundColor: c.primary + '60' }]} />
      </View>
    </SafeAreaView>
  );
});

MainScreen.displayName = 'MainScreen';

// ── Settings icon (pure View drawing) ─────────────────────────────────────────

const SettingsIcon: React.FC<{ color: string }> = ({ color }) => (
  <View style={{ width: 18, height: 18, alignItems: 'center', justifyContent: 'center', gap: 3 }}>
    {[0, 1, 2].map(i => (
      <View key={i} style={{ width: 14 + (i === 1 ? -4 : 0), height: 1.5, borderRadius: 1, backgroundColor: color }} />
    ))}
  </View>
);

// ── Styles ─────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 22,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  headerLeft: {
    alignItems: 'flex-start',
  },
  wordmarkContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  wordmarkIcon: {
    fontSize: 16,
  },
  wordmark: {
    fontSize: 26,
    fontWeight: '400',
    letterSpacing: -1,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dotWrapper: {
    width: 10,
    height: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    position: 'absolute',
  },
  dotRing: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 1.5,
    position: 'absolute',
  },
  statusLabel: {
    fontSize: 12,
    fontWeight: '500',
    letterSpacing: 0.4,
  },
  settingsBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingTop: 12,
  },

  // ── Loading skeletons ──────────────────────────────────────────────────────
  loadingOuter: {
    paddingTop: 24,
    gap: 16,
  },
  skeleton: {
    height: 100,
    borderRadius: 12,
    borderWidth: 1,
    opacity: 0.6,
  },

  // ── Empty state ────────────────────────────────────────────────────────────
  emptyOuter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
    paddingBottom: 40,
    gap: 44,
  },
  ring3: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
    borderWidth: 1,
    top: -140 + 56,
    left: -140 + 56,
  },
  ring2: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    borderWidth: 1,
    top: -100 + 56,
    left: -100 + 56,
  },
  ring1: {
    position: 'absolute',
    width: 132,
    height: 132,
    borderRadius: 66,
    borderWidth: 1,
    top: -66 + 56,
    left: -66 + 56,
  },
  ringCenter: {
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyWordmark: {
    fontSize: 24,
    fontWeight: '400',
    letterSpacing: -1,
  },
  emptyTextBlock: {
    alignItems: 'center',
    gap: 8,
    marginTop: 20,
  },
  emptyTitle: {
    fontSize: 28,
    fontWeight: '400',
    letterSpacing: -0.5,
  },
  emptyBody: {
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
    letterSpacing: 0.1,
  },

  // ── Card feed ──────────────────────────────────────────────────────────────
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 20,
    marginBottom: 20,
    paddingHorizontal: 2,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '500',
    letterSpacing: 1.5,
  },
  sectionLine: {
    flex: 1,
    height: 1,
  },
  sectionCount: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  gridContainer: {
    flexDirection: 'row',
    width: '100%',
    gap: 16,
  },
  gridColumn: {
    flex: 1,
    gap: 12,
  },

  // ── Footer ─────────────────────────────────────────────────────────────────
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingVertical: 20,
    borderTopWidth: 1,
  },
  footerDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  footerLabel: {
    fontSize: 11,
    fontWeight: '500',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
});

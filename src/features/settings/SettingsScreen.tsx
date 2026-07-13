import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  StatusBar,
  Switch,
  Platform,
  useWindowDimensions,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  FadeIn,
  FadeOut,
  FadeInDown,
  Layout,
} from 'react-native-reanimated';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { setTheme, setThemeType, selectThemeMode, selectThemeType, ThemeType } from '../../store/themeSlice';
import { useTheme } from '../../theme/useTheme';

import { useNavigation, DrawerActions } from '@react-navigation/native';

// Custom Vector Chevron component drawn using React Native Views for crisp rendering
const Chevron: React.FC<{ color: string; animStyle: any }> = React.memo(({ color, animStyle }) => {
  return (
    <Animated.View style={[styles.chevronContainer, animStyle]}>
      <View style={[styles.chevronLine, { backgroundColor: color, left: 0, transform: [{ rotate: '45deg' }] }]} />
      <View style={[styles.chevronLine, { backgroundColor: color, left: 5, transform: [{ rotate: '-45deg' }] }]} />
    </Animated.View>
  );
});

Chevron.displayName = 'Chevron';

export const SettingsScreen: React.FC = React.memo(() => {
  const dispatch = useAppDispatch();
  const navigation = useNavigation();
  const currentMode = useAppSelector(selectThemeMode);
  const currentThemeType = useAppSelector(selectThemeType);
  const { colors: themeColors, isDark, fonts } = useTheme();
  const { width } = useWindowDimensions();

  // Dropdown open/close state
  const [isOpen, setIsOpen] = useState(false);

  // Chevron rotation shared value
  const chevronRotation = useSharedValue(0);
  const triggerScale = useSharedValue(1);

  // Switch preferences states
  const [hapticToggle, setHapticToggle] = useState(true);
  const [devToggle, setDevToggle] = useState(false);

  const themeOptions = [
    { label: 'Default Palette', description: 'Editorial cream and dark navy', value: 'default' as ThemeType, primaryColor: '#cc785c' },
    { label: 'Sage - Light', description: 'Quiet oat background with forest accents', value: 'sage-light' as ThemeType, primaryColor: '#456353' },
    { label: 'Sage - Dark', description: 'Deep moss backdrop with mint highlights', value: 'sage-dark' as ThemeType, primaryColor: '#76a388' },
  ];

  const handleSelectTheme = useCallback((type: ThemeType) => {
    dispatch(setThemeType(type));
    setIsOpen(false);
  }, [dispatch]);

  const handleToggleDefaultMode = useCallback(() => {
    dispatch(setTheme(currentMode === 'light' ? 'dark' : 'light'));
  }, [dispatch, currentMode]);

  const activeOption = themeOptions.find(opt => opt.value === currentThemeType) || themeOptions[0];

  // Rotate chevron on state toggle
  useEffect(() => {
    chevronRotation.value = withTiming(isOpen ? 180 : 0, { duration: 250 });
  }, [isOpen, chevronRotation]);

  const chevronAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ rotate: `${chevronRotation.value}deg` }],
    };
  });

  const triggerAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: triggerScale.value }],
    };
  });

  const handlePressIn = useCallback(() => {
    triggerScale.value = withSpring(0.97, { damping: 10, stiffness: 350 });
  }, [triggerScale]);

  const handlePressOut = useCallback(() => {
    triggerScale.value = withSpring(1, { damping: 10, stiffness: 350 });
  }, [triggerScale]);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: themeColors.background }]}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={themeColors.background}
      />
      <View style={[styles.container, { width: '100%', maxWidth: 800, alignSelf: 'center' }]}>
        {/* Header Bar */}
        <View style={[styles.header, { borderBottomColor: themeColors.border }]}>
          <TouchableOpacity onPress={() => navigation.dispatch(DrawerActions.openDrawer())} style={styles.backButton} activeOpacity={0.7}>
            <Text style={[styles.backText, { color: themeColors.primary, fontFamily: fonts.sans }]}>☰ Menu</Text>
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: themeColors.textPrimary, fontFamily: fonts.display }]}>Aesthetics & Settings</Text>
          <View style={styles.headerSpacer} />
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Custom Accordion Dropdown Group */}
          <View style={styles.cardGroup}>
            <Text style={[styles.groupLabel, { color: themeColors.textSecondary, fontFamily: fonts.sans }]}>Theme & Design</Text>
            
            <View style={styles.dropdownContainer}>
              <TouchableOpacity
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
                onPress={() => setIsOpen(!isOpen)}
                activeOpacity={1}
              >
                <Animated.View
                  style={[
                    styles.selectorCard,
                    {
                      backgroundColor: themeColors.card,
                      borderColor: themeColors.border,
                      borderBottomLeftRadius: isOpen ? 0 : 16,
                      borderBottomRightRadius: isOpen ? 0 : 16,
                    },
                    triggerAnimatedStyle
                  ]}
                >
                  <View style={styles.selectorLeft}>
                    <View style={[styles.themePill, { backgroundColor: activeOption.primaryColor }]} />
                    <View style={styles.selectorTexts}>
                      <Text style={[styles.selectorLabel, { color: themeColors.textSecondary, fontFamily: fonts.sans }]}>Active Theme</Text>
                      <Text style={[styles.selectorValue, { color: themeColors.textPrimary, fontFamily: fonts.sans }]}>{activeOption.label}</Text>
                    </View>
                  </View>
                  <View style={[styles.chevronBadge, { backgroundColor: themeColors.border }]}>
                    <Chevron color={themeColors.textSecondary} animStyle={chevronAnimatedStyle} />
                  </View>
                </Animated.View>
              </TouchableOpacity>

              {/* Seamlessly connected dropdown options card */}
              {isOpen && (
                <Animated.View
                  entering={FadeIn.duration(200)}
                  exiting={FadeOut.duration(150)}
                  layout={Layout.springify().damping(18)}
                  style={[
                    styles.optionsCard,
                    {
                      backgroundColor: themeColors.card,
                      borderColor: themeColors.border,
                    },
                  ]}
                >
                  {themeOptions.map((opt, idx) => {
                    const isSelected = currentThemeType === opt.value;
                    return (
                      <View key={opt.value}>
                        {idx > 0 && <View style={[styles.itemDivider, { backgroundColor: themeColors.border }]} />}
                        <TouchableOpacity
                          style={styles.optionRow}
                          onPress={() => handleSelectTheme(opt.value)}
                          activeOpacity={0.7}
                        >
                          <View style={styles.optionLeft}>
                            <View style={[styles.optionPill, { backgroundColor: opt.primaryColor }]} />
                            <View style={styles.optionTexts}>
                              <Text style={[styles.optionLabel, { color: themeColors.textPrimary, fontFamily: fonts.sans }, isSelected && styles.boldText]}>
                                {opt.label}
                              </Text>
                              <Text style={[styles.optionDescription, { color: themeColors.textSecondary, fontFamily: fonts.sans }]}>
                                {opt.description}
                              </Text>
                            </View>
                          </View>
                          {isSelected && (
                            <View style={[styles.activeCheckCircle, { backgroundColor: themeColors.primary }]}>
                              <Text style={styles.activeCheck}>✓</Text>
                            </View>
                          )}
                        </TouchableOpacity>
                      </View>
                    );
                  })}
                </Animated.View>
              )}
            </View>
          </View>

          {/* Conditional Mode Switch Card */}
          {currentThemeType === 'default' && (
            <Animated.View entering={FadeInDown.delay(100).duration(450)} style={styles.cardGroup}>
              <View
                style={[
                  styles.settingRowCard,
                  {
                    backgroundColor: themeColors.card,
                    borderColor: themeColors.border,
                  },
                ]}
              >
                <View style={styles.rowLeftText}>
                  <Text style={[styles.rowLabel, { color: themeColors.textPrimary, fontFamily: fonts.sans }]}>Standard Dark Mode</Text>
                  <Text style={[styles.rowDescription, { color: themeColors.textSecondary, fontFamily: fonts.sans }]}>
                    Toggle standard background to dark navy product surface
                  </Text>
                </View>
                <Switch
                  value={currentMode === 'dark'}
                  onValueChange={handleToggleDefaultMode}
                  trackColor={{ false: themeColors.border, true: themeColors.primary }}
                  thumbColor={currentMode === 'dark' ? themeColors.primary : '#A0AEC0'}
                />
              </View>
            </Animated.View>
          )}

          {/* Real-time Miniature UI preview */}
          <Animated.View entering={FadeInDown.delay(200).duration(500)} style={styles.cardGroup}>
            <Text style={[styles.groupLabel, { color: themeColors.textSecondary, fontFamily: fonts.sans }]}>Live Interface Mockup</Text>
            
            <View style={[styles.previewContainer, { backgroundColor: themeColors.card, borderColor: themeColors.border }]}>
              {/* Phone Status bar mock */}
              <View style={styles.mockStatusBar}>
                <Text style={[styles.mockStatusTime, { color: themeColors.textSecondary }]}>9:41 AM</Text>
                <View style={styles.mockStatusIcons}>
                  <View style={[styles.mockSignal, { backgroundColor: themeColors.textSecondary }]} />
                  <View style={[styles.mockWifi, { borderColor: themeColors.textSecondary }]} />
                  <View style={[styles.mockBattery, { borderColor: themeColors.textSecondary }]} />
                </View>
              </View>

              {/* Phone Header mock */}
              <View style={[styles.mockHeaderBar, { borderBottomColor: themeColors.border }]}>
                <Text style={[styles.mockLogo, { color: themeColors.textPrimary, fontFamily: fonts.display }]}>✦ sofi</Text>
                <View style={[styles.mockAvatar, { backgroundColor: themeColors.border }]} />
              </View>

              {/* Phone content mock */}
              <View style={[styles.mockCanvas, { backgroundColor: themeColors.background }]}>
                <Text style={[styles.mockGreeting, { color: themeColors.primary, fontFamily: fonts.display }]}>sofi</Text>
                <Text style={[styles.mockSubtitle, { color: themeColors.textSecondary, fontFamily: fonts.sans }]}>Nothing new. SOFi will reach you here.</Text>

                {/* Mock file card */}
                <View style={[styles.mockCard, { backgroundColor: themeColors.card, borderColor: themeColors.border }]}>
                  <View style={[styles.mockAccentBar, { backgroundColor: themeColors.primary }]} />
                  <View style={styles.mockCardTexts}>
                    <Text style={[styles.mockCardLabel, { color: themeColors.primary, fontFamily: fonts.sans }]}>MD</Text>
                    <Text style={[styles.mockCardTitle, { color: themeColors.textPrimary, fontFamily: fonts.sans }]}>Research Report</Text>
                  </View>
                  <Text style={[styles.mockCardBtnTxt, { color: themeColors.primary }]}>→</Text>
                </View>

                {/* Mock PDF pill */}
                <View style={[styles.mockButton, { backgroundColor: themeColors.card, borderColor: themeColors.border, borderWidth: 1 }]}>
                  <Text style={[styles.mockButtonTxt, { color: '#EF4444', fontFamily: fonts.sans }]}>PDF  </Text>
                  <Text style={[styles.mockButtonTxt, { color: themeColors.textPrimary, flex: 1, fontFamily: fonts.sans }]}>Contract.pdf</Text>
                  <Text style={[styles.mockButtonTxt, { color: '#EF4444', fontFamily: fonts.sans }]}>↗</Text>
                </View>
              </View>
            </View>
          </Animated.View>

          {/* Additional Preferences Panel */}
          <Animated.View entering={FadeInDown.delay(300).duration(550)} style={styles.cardGroup}>
            <Text style={[styles.groupLabel, { color: themeColors.textSecondary, fontFamily: fonts.sans }]}>Device Preferences</Text>
            
            <View style={[styles.panelContainer, { backgroundColor: themeColors.card, borderColor: themeColors.border }]}>
              <View style={styles.panelRow}>
                <View style={styles.rowLeftText}>
                  <Text style={[styles.rowLabel, { color: themeColors.textPrimary, fontFamily: fonts.sans }]}>Tactile Haptic Feedback</Text>
                  <Text style={[styles.rowDescription, { color: themeColors.textSecondary, fontFamily: fonts.sans }]}>Vibrate on card presses and actions</Text>
                </View>
                <Switch
                  value={hapticToggle}
                  onValueChange={setHapticToggle}
                  trackColor={{ false: themeColors.border, true: themeColors.primary }}
                  thumbColor={hapticToggle ? themeColors.primary : '#A0AEC0'}
                />
              </View>
              <View style={[styles.panelDivider, { backgroundColor: themeColors.border }]} />
              <View style={styles.panelRow}>
                <View style={styles.rowLeftText}>
                  <Text style={[styles.rowLabel, { color: themeColors.textPrimary, fontFamily: fonts.sans }]}>Developer Diagnostics</Text>
                  <Text style={[styles.rowDescription, { color: themeColors.textSecondary, fontFamily: fonts.sans }]}>Display server-driven UI log streams</Text>
                </View>
                <Switch
                  value={devToggle}
                  onValueChange={setDevToggle}
                  trackColor={{ false: themeColors.border, true: themeColors.primary }}
                  thumbColor={devToggle ? themeColors.primary : '#A0AEC0'}
                />
              </View>
            </View>
          </Animated.View>

          {/* System metadata */}
          <Text style={[styles.versionText, { color: themeColors.textSecondary, fontFamily: fonts.sans }]}>
            Sofi App v1.0  ·  Built by Zafar
          </Text>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
});

SettingsScreen.displayName = 'SettingsScreen';

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  backButton: {
    paddingVertical: 6,
  },
  backText: {
    fontSize: 15,
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '400',
    letterSpacing: -0.2,
  },
  headerSpacer: {
    width: 60,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 50,
  },
  cardGroup: {
    width: '100%',
    marginBottom: 24,
  },
  groupLabel: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginBottom: 10,
    marginLeft: 4,
  },
  dropdownContainer: {
    width: '100%',
  },
  selectorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderWidth: 1,
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.03,
        shadowRadius: 8,
      },
      android: {
        elevation: 1,
      },
    }),
  },
  selectorLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  themePill: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: '#ffffff',
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  selectorTexts: {
    gap: 2,
  },
  selectorLabel: {
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  selectorValue: {
    fontSize: 16,
    fontWeight: '500',
  },
  chevronBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chevronContainer: {
    width: 12,
    height: 8,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chevronLine: {
    position: 'absolute',
    width: 7,
    height: 2.2,
    borderRadius: 1,
    top: 3,
  },
  optionsCard: {
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
    borderWidth: 1,
    borderTopWidth: 0,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.05,
        shadowRadius: 12,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  optionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    flex: 1,
  },
  optionPill: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#ffffff',
  },
  optionTexts: {
    gap: 2,
    flex: 1,
  },
  optionLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  optionDescription: {
    fontSize: 11,
    lineHeight: 14,
  },
  boldText: {
    fontWeight: '800',
  },
  activeCheckCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeCheck: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '800',
    top: -0.5,
  },
  itemDivider: {
    height: 1,
    width: '90%',
    alignSelf: 'center',
    opacity: 0.5,
  },
  settingRowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  rowLeftText: {
    flex: 1,
    paddingRight: 16,
    gap: 2,
  },
  rowLabel: {
    fontSize: 15,
    fontWeight: '500',
  },
  rowDescription: {
    fontSize: 12,
    lineHeight: 16,
  },
  previewContainer: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 16,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.05,
        shadowRadius: 16,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  mockStatusBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    paddingHorizontal: 8,
  },
  mockStatusTime: {
    fontSize: 10,
    fontWeight: '600',
  },
  mockStatusIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  mockSignal: {
    width: 10,
    height: 6,
    borderRadius: 1,
  },
  mockWifi: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 1.5,
  },
  mockBattery: {
    width: 14,
    height: 8,
    borderWidth: 1,
    borderRadius: 1.5,
  },
  mockHeaderBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    marginBottom: 10,
    paddingHorizontal: 4,
  },
  mockLogo: {
    fontSize: 16,
    fontWeight: '400',
  },
  mockAvatar: {
    width: 18,
    height: 18,
    borderRadius: 9,
  },
  mockCanvas: {
    padding: 12,
    borderRadius: 14,
    alignItems: 'center',
  },
  mockGreeting: {
    fontSize: 18,
    fontWeight: '400',
    textAlign: 'center',
    marginTop: 6,
  },
  mockSubtitle: {
    fontSize: 11,
    textAlign: 'center',
    marginBottom: 12,
  },
  mockCard: {
    flexDirection: 'row',
    width: '100%',
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    marginBottom: 12,
  },
  mockAccentBar: {
    width: 4,
    height: 24,
    borderRadius: 2,
    marginRight: 10,
  },
  mockCardTexts: {
    flex: 1,
    gap: 2,
  },
  mockCardLabel: {
    fontSize: 7,
    fontWeight: '600',
    letterSpacing: 0.8,
  },
  mockCardTitle: {
    fontSize: 12,
    fontWeight: '500',
  },
  mockCardBtn: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 6,
  },
  mockCardBtnTxt: {
    fontSize: 9,
    fontWeight: '700',
  },
  mockButton: {
    width: '100%',
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  mockButtonTxt: {
    fontSize: 11,
    fontWeight: '700',
  },
  panelContainer: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  panelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  panelDivider: {
    height: 1,
    width: '100%',
  },
  versionText: {
    textAlign: 'center',
    fontSize: 11,
    marginTop: 10,
    fontWeight: '500',
  },
});

export default SettingsScreen;

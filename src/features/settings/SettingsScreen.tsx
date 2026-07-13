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
  TextInput,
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
import {
  setTheme,
  setThemeType,
  selectThemeMode,
  selectThemeType,
  ThemeType,
  setAccentPreset,
  setCustomAccent,
  selectAccentPreset,
  selectCustomAccent,
} from '../../store/themeSlice';
import { useTheme, ACCENT_PRESETS } from '../../theme/useTheme';

import { useNavigation, DrawerActions } from '@react-navigation/native';
import { triggerHaptic } from '../../utils/haptics';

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
  const activePreset = useAppSelector(selectAccentPreset);
  const customAccentValue = useAppSelector(selectCustomAccent);

  const { colors: themeColors, isDark, fonts } = useTheme();
  const { width } = useWindowDimensions();

  // Switch preferences states
  const [hapticToggle, setHapticToggle] = useState(true);
  const [devToggle, setDevToggle] = useState(false);

  // Hex input state
  const [hexInput, setHexInput] = useState(customAccentValue || '');
  const [hexError, setHexError] = useState<string | null>(null);

  // Sync custom hex input state when value changes in store
  useEffect(() => {
    setHexInput(customAccentValue || '');
    setHexError(null);
  }, [customAccentValue]);

  const handleToggleDefaultMode = useCallback(() => {
    dispatch(setTheme(currentMode === 'light' ? 'dark' : 'light'));
  }, [dispatch, currentMode]);

  const handleSelectPreset = useCallback((preset: string) => {
    triggerHaptic('impactLight');
    dispatch(setAccentPreset(preset));
  }, [dispatch]);

  const isValidHex = (hex: string) => {
    return /^#[0-9A-Fa-f]{6}$|^#[0-9A-Fa-f]{3}$/.test(hex);
  };

  const handleApplyCustomHex = useCallback(() => {
    triggerHaptic('impactMedium');
    // Auto-prepend hash if missing
    let formatted = hexInput.trim();
    if (formatted && !formatted.startsWith('#')) {
      formatted = '#' + formatted;
    }
    
    if (!formatted) {
      dispatch(setCustomAccent(null));
      setHexError(null);
      return;
    }

    if (isValidHex(formatted)) {
      dispatch(setCustomAccent(formatted));
      setHexError(null);
    } else {
      setHexError('Invalid hex code. Use e.g. #FF0055');
    }
  }, [dispatch, hexInput]);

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
          {/* Theme & Design Group */}
          <View style={styles.cardGroup}>
            <Text style={[styles.groupLabel, { color: themeColors.textSecondary, fontFamily: fonts.sans }]}>Theme & Design</Text>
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
                <Text style={[styles.rowLabel, { color: themeColors.textPrimary, fontFamily: fonts.sans }]}>Dark Mode</Text>
                <Text style={[styles.rowDescription, { color: themeColors.textSecondary, fontFamily: fonts.sans }]}>
                  Toggle dark mode utilizing the premium dark ink style.
                </Text>
              </View>
              <Switch
                value={currentMode === 'dark'}
                onValueChange={handleToggleDefaultMode}
                trackColor={{ false: themeColors.border, true: themeColors.primary }}
                thumbColor={currentMode === 'dark' ? themeColors.primary : '#A0AEC0'}
              />
            </View>
          </View>

          {/* Accent Color Selection Group */}
          <View style={styles.cardGroup}>
            <Text style={[styles.groupLabel, { color: themeColors.textSecondary, fontFamily: fonts.sans }]}>Accent Color</Text>
            <View
              style={[
                styles.panelContainer,
                {
                  backgroundColor: themeColors.card,
                  borderColor: themeColors.border,
                  padding: 16,
                  borderRadius: 16,
                  borderWidth: 1,
                  gap: 16,
                },
              ]}
            >
              {/* Preset colors row */}
              <View>
                <Text style={[styles.rowLabel, { color: themeColors.textPrimary, fontFamily: fonts.sans, marginBottom: 12 }]}>Preset Accent Colors</Text>
                <View style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
                  {Object.keys(ACCENT_PRESETS).map((key) => {
                    const presetColors = ACCENT_PRESETS[key];
                    const displayColor = isDark ? presetColors.dark : presetColors.light;
                    const isSelected = activePreset === key && !customAccentValue;
                    
                    return (
                      <TouchableOpacity
                        key={key}
                        onPress={() => handleSelectPreset(key)}
                        activeOpacity={0.7}
                        style={[
                          styles.presetCircle,
                          {
                            backgroundColor: displayColor,
                            borderColor: themeColors.textPrimary,
                            borderWidth: isSelected ? 2 : 0,
                            transform: [{ scale: isSelected ? 1.15 : 1 }],
                          }
                        ]}
                      >
                        {isSelected && (
                          <Text style={[styles.checkMarkText, { color: isDark ? '#000000' : '#ffffff' }]}>✓</Text>
                        )}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              <View style={[styles.panelDivider, { backgroundColor: themeColors.border }]} />

              {/* Custom Hex Code input */}
              <View>
                <Text style={[styles.rowLabel, { color: themeColors.textPrimary, fontFamily: fonts.sans, marginBottom: 8 }]}>Custom Hex Accent</Text>
                <Text style={[styles.rowDescription, { color: themeColors.textSecondary, fontFamily: fonts.sans, marginBottom: 12 }]}>
                  Type any hex code (e.g. #FF3B30) to customize your accent.
                </Text>
                
                <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
                  <View style={{ flex: 1, position: 'relative', justifyContent: 'center' }}>
                    <TextInput
                      value={hexInput}
                      onChangeText={setHexInput}
                      placeholder="#7C3AED"
                      placeholderTextColor={themeColors.textTertiary}
                      autoCapitalize="characters"
                      maxLength={7}
                      style={[
                        styles.hexInput,
                        {
                          backgroundColor: themeColors.background,
                          color: themeColors.textPrimary,
                          borderColor: hexError ? '#EF4444' : themeColors.border,
                          fontFamily: fonts.monospace,
                        }
                      ]}
                    />
                    {hexInput.startsWith('#') && hexInput.length >= 4 && isValidHex(hexInput) && (
                      <View
                        style={[
                          styles.hexPreviewIndicator,
                          {
                            backgroundColor: hexInput,
                            borderColor: themeColors.border,
                          }
                        ]}
                      />
                    )}
                  </View>

                  <TouchableOpacity
                    onPress={handleApplyCustomHex}
                    activeOpacity={0.8}
                    style={[
                      styles.applyBtn,
                      {
                        backgroundColor: themeColors.buttonBackground,
                      }
                    ]}
                  >
                    <Text style={[styles.applyBtnText, { color: themeColors.buttonText, fontFamily: fonts.sans }]}>
                      Apply
                    </Text>
                  </TouchableOpacity>
                </View>
                {hexError && (
                  <Text style={[styles.hexErrorText, { fontFamily: fonts.sans }]}>{hexError}</Text>
                )}
              </View>
            </View>
          </View>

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
                <Text style={[styles.mockLogo, { color: themeColors.textPrimary, fontFamily: fonts.display }]}>
                  <Text style={{ color: themeColors.accent }}>✦</Text> sofi
                </Text>
                <View style={[styles.mockAvatar, { backgroundColor: themeColors.border }]} />
              </View>

              {/* Phone content mock */}
              <View style={[styles.mockCanvas, { backgroundColor: themeColors.background }]}>
                <Text style={[styles.mockGreeting, { color: themeColors.primary, fontFamily: fonts.display }]}>sofi</Text>
                <Text style={[styles.mockSubtitle, { color: themeColors.textSecondary, fontFamily: fonts.sans }]}>Nothing new. SOFi will reach you here.</Text>

                {/* Mock file card */}
                <View style={[styles.mockCard, { backgroundColor: themeColors.card, borderColor: themeColors.border }]}>
                  <View style={[styles.mockAccentBar, { backgroundColor: themeColors.accent }]} />
                  <View style={styles.mockCardTexts}>
                    <Text style={[styles.mockCardLabel, { color: themeColors.accent, fontFamily: fonts.sans }]}>MD</Text>
                    <Text style={[styles.mockCardTitle, { color: themeColors.textPrimary, fontFamily: fonts.sans }]}>Research Report</Text>
                  </View>
                  <Text style={[styles.mockCardBtnTxt, { color: themeColors.accent }]}>→</Text>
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
  presetCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkMarkText: {
    fontSize: 14,
    fontWeight: '800',
    top: -0.5,
  },
  hexInput: {
    height: 44,
    borderRadius: 8,
    borderWidth: 1,
    paddingLeft: 12,
    paddingRight: 40,
    fontSize: 14,
    letterSpacing: 1,
  },
  hexPreviewIndicator: {
    position: 'absolute',
    right: 12,
    top: 12,
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
  },
  applyBtn: {
    height: 44,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  applyBtnText: {
    fontSize: 14,
    fontWeight: '600',
  },
  hexErrorText: {
    color: '#EF4444',
    fontSize: 12,
    marginTop: 6,
  },
  versionText: {
    textAlign: 'center',
    fontSize: 11,
    marginTop: 10,
    fontWeight: '500',
  },
});

export default SettingsScreen;

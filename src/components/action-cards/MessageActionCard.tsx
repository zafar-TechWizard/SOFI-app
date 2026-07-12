import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, Pressable, Linking, Alert, Platform, Switch, PermissionsAndroid } from 'react-native';
import Animated, { FadeInDown, useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { MessagePayload } from '../../types/sdui';
import { MessagePayload } from '../../types/sdui';
import { useTheme } from '../../theme/useTheme';
import { triggerHaptic } from '../../utils/haptics';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface MessageActionCardProps {
  payload: MessagePayload;
}

export const MessageActionCard: React.FC<MessageActionCardProps> = React.memo(({ payload }) => {
  const { name, phoneNumber, messageBody } = payload;
  const [useWhatsApp, setUseWhatsApp] = useState(false);
  const buttonScale = useSharedValue(1);
  const { colors: themeColors, fonts } = useTheme();

  const buttonAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: buttonScale.value }],
    };
  });

  const handlePressIn = useCallback(() => {
    buttonScale.value = withSpring(0.92, { damping: 10, stiffness: 300 });
  }, [buttonScale]);

  const handlePressOut = useCallback(() => {
    buttonScale.value = withSpring(1, { damping: 10, stiffness: 300 });
  }, [buttonScale]);

  const handleSendMessage = useCallback(async () => {
    triggerHaptic('impactMedium');
    if (useWhatsApp) {
      // 1. WhatsApp Delivery Flow
      const cleanPhone = phoneNumber.replace(/[^\d]/g, ''); // "+917206075613" -> "917206075613"
      const whatsappUrl = `whatsapp://send?phone=${cleanPhone}&text=${encodeURIComponent(messageBody)}`;
      const fallbackUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(messageBody)}`;

      try {
        const supported = await Linking.canOpenURL(whatsappUrl);
        if (supported) {
          await Linking.openURL(whatsappUrl);
        } else {
          // Open fallback web-redirect link
          await Linking.openURL(fallbackUrl);
        }
      } catch (error) {
        Alert.alert('Error', 'Unable to redirect to WhatsApp.');
      }
    } else {
      // 2. Standard SMS Delivery Flow
      // Request SMS runtime permission on Android
      if (Platform.OS === 'android') {
        try {
          const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.SEND_SMS,
            {
              title: 'Sofi SMS Permission',
              message: `Sofi needs permission to send SMS messages to ${name}.`,
              buttonNeutral: 'Ask Me Later',
              buttonNegative: 'Cancel',
              buttonPositive: 'OK',
            }
          );
          if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
            Alert.alert('Permission Denied', 'Sofi cannot send SMS messages without permission.');
            return;
          }
        } catch (err) {
          Alert.alert('Error', 'Unable to check SMS permissions.');
          return;
        }
      }

      const separator = Platform.OS === 'ios' ? '&' : '?';
      const url = `sms:${phoneNumber}${separator}body=${encodeURIComponent(messageBody)}`;
      try {
        await Linking.openURL(url);
      } catch (error) {
        Alert.alert('Error', `Your device could not open the messaging app for: ${phoneNumber}`);
      }
    }
  }, [phoneNumber, messageBody, useWhatsApp, name]);

  return (
    <Animated.View
      entering={FadeInDown.duration(450).springify()}
      style={[
        styles.card,
        {
          backgroundColor: themeColors.card,
          borderColor: themeColors.border,
          shadowColor: themeColors.shadow,
        },
      ]}
    >
      <View style={[styles.leftAccent, { backgroundColor: themeColors.accent }]} />
      <View style={styles.body}>
        <View style={styles.contentColumn}>
          <View style={styles.textContainer}>
            <Text style={[styles.label, { color: themeColors.accent, fontFamily: fonts.sans }]}>SMS Action</Text>
            <Text style={[styles.name, { color: themeColors.textPrimary, fontFamily: fonts.display }]}>Message to {name}</Text>
            <Text numberOfLines={2} style={[styles.preview, { color: themeColors.textSecondary, fontFamily: fonts.sans }]}>
              "{messageBody}"
            </Text>
          </View>
          
          {/* Toggle switcher block */}
          <View style={styles.toggleRow}>
            <Text style={[styles.toggleText, { color: themeColors.textSecondary, fontFamily: fonts.sans }]}>Send via WhatsApp</Text>
            <Switch
              value={useWhatsApp}
              onValueChange={(val) => {
                triggerHaptic('impactLight');
                setUseWhatsApp(val);
              }}
              trackColor={{ false: themeColors.border, true: '#10B981' }}
              thumbColor={useWhatsApp ? '#34D399' : themeColors.accent}
              style={styles.switch}
            />
          </View>
        </View>

        <AnimatedPressable
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          onPress={handleSendMessage}
          style={[
            styles.button,
            { backgroundColor: themeColors.accent },
            buttonAnimatedStyle,
          ]}
          accessibilityRole="button"
          accessibilityLabel={`Send message to ${name}`}
        >
          <Text style={[styles.buttonText, { color: themeColors.buttonText, fontFamily: fonts.sans }]}>Send</Text>
        </AnimatedPressable>
      </View>
    </Animated.View>
  );
});


MessageActionCard.displayName = 'MessageActionCard';

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: '#121420',
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#1F2937',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 4,
    width: '100%',
  },
  leftAccent: {
    width: 6,
    backgroundColor: '#8B5CF6',
  },
  body: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  contentColumn: {
    flex: 1,
    paddingRight: 16,
  },
  textContainer: {
    marginBottom: 12,
  },
  label: {
    fontWeight: '700',
    fontSize: 10,
    color: '#8B5CF6',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginBottom: 4,
  },
  name: {
    fontWeight: '400',
    fontSize: 18,
    color: '#F9FAFB',
    marginBottom: 4,
  },
  preview: {
    fontWeight: '500',
    fontSize: 13,
    color: '#9CA3AF',
    fontStyle: 'italic',
    lineHeight: 18,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  toggleText: {
    fontWeight: '500',
    fontSize: 12,
    color: '#9CA3AF',
  },
  switch: {
    transform: [{ scaleX: 0.8 }, { scaleY: 0.8 }],
  },
  button: {
    backgroundColor: '#8B5CF6',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 80,
  },
  buttonText: {
    fontWeight: '700',
    fontSize: 14,
    color: '#FFFFFF',
  },
});

import React, { useCallback } from 'react';
import { View, Text, StyleSheet, Pressable, Linking, Alert, Platform, PermissionsAndroid } from 'react-native';
import Animated, { FadeInDown, useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { CallPayload } from '../../types/sdui';
import { CallPayload } from '../../types/sdui';
import { useTheme } from '../../theme/useTheme';
import { triggerHaptic } from '../../utils/haptics';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface CallActionCardProps {
  payload: CallPayload;
}

export const CallActionCard: React.FC<CallActionCardProps> = React.memo(({ payload }) => {
  const { name, phoneNumber } = payload;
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

  const handleCall = useCallback(async () => {
    triggerHaptic('impactMedium');
    // Request CALL_PHONE permission on Android
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CALL_PHONE,
          {
            title: 'Sofi Call Permission',
            message: `Sofi needs phone access to call ${name} directly.`,
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          }
        );
        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          Alert.alert('Permission Denied', 'Sofi cannot make phone calls without permission.');
          return;
        }
      } catch (err) {
        Alert.alert('Error', 'Unable to check phone permissions.');
        return;
      }
    }

    const url = Platform.OS === 'ios' ? `telprompt:${phoneNumber}` : `tel:${phoneNumber}`;
    try {
      await Linking.openURL(url);
    } catch (error) {
      Alert.alert('Error', `Your device could not initiate the call to: ${phoneNumber}`);
    }
  }, [phoneNumber, name]);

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
      <View style={[styles.leftAccent, { backgroundColor: themeColors.primary }]} />
      <View style={styles.body}>
        <View style={styles.textContainer}>
          <Text style={[styles.label, { color: themeColors.primary, fontFamily: fonts.sans }]}>Call Action</Text>
          <Text style={[styles.name, { color: themeColors.textPrimary, fontFamily: fonts.display }]}>{name}</Text>
          <Text style={[styles.phoneNumber, { color: themeColors.textSecondary, fontFamily: fonts.sans }]}>{phoneNumber}</Text>
        </View>
        <AnimatedPressable
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          onPress={handleCall}
          style={[
            styles.button,
            { backgroundColor: themeColors.buttonBackground },
            buttonAnimatedStyle,
          ]}
          accessibilityRole="button"
          accessibilityLabel={`Call ${name}`}
        >
          <Text style={[styles.buttonText, { color: themeColors.buttonText, fontFamily: fonts.sans }]}>Call</Text>
        </AnimatedPressable>
      </View>
    </Animated.View>
  );
});


CallActionCard.displayName = 'CallActionCard';

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: '#121420', // Premium dark matte background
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
    backgroundColor: '#3B82F6', // Sleek blue highlight
  },
  body: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  textContainer: {
    flex: 1,
    paddingRight: 16,
  },
  label: {
    fontWeight: '700',
    fontSize: 10,
    color: '#3B82F6',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginBottom: 4,
  },
  name: {
    fontWeight: '400',
    fontSize: 18,
    color: '#F9FAFB',
    marginBottom: 2,
  },
  phoneNumber: {
    fontWeight: '500',
    fontSize: 14,
    color: '#9CA3AF',
  },
  button: {
    backgroundColor: '#3B82F6',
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

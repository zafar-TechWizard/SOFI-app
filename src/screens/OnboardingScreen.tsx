import React, { useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, useWindowDimensions, StatusBar } from 'react-native';
import WebView from 'react-native-webview';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withRepeat,
  withSequence,
  withTiming,
  FadeIn,
  FadeInDown,
} from 'react-native-reanimated';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { sofiHtml } from '../assets/sofiHtml';
import { triggerHaptic } from '../utils/haptics';

type OnboardingScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Onboarding'>;

interface Props {
  navigation: OnboardingScreenNavigationProp;
}

export const OnboardingScreen: React.FC<Props> = ({ navigation }) => {
  const { width } = useWindowDimensions();

  // Fluid breathing animation for the button
  const breatheScale = useSharedValue(1);
  const pressScale = useSharedValue(1);

  useEffect(() => {
    breatheScale.value = withRepeat(
      withSequence(
        withTiming(1.03, { duration: 2500 }),
        withTiming(1, { duration: 2500 })
      ),
      -1,
      true
    );
  }, [breatheScale]);

  const buttonAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { scale: breatheScale.value * pressScale.value }
      ],
    };
  });

  const handlePressIn = useCallback(() => {
    triggerHaptic('impactLight');
    pressScale.value = withSpring(0.92, { damping: 15, stiffness: 300 });
  }, [pressScale]);

  const handlePressOut = useCallback(() => {
    pressScale.value = withSpring(1, { damping: 15, stiffness: 300 });
  }, [pressScale]);

  const handleContinue = useCallback(() => {
    triggerHaptic('impactMedium');
    // Navigate and replace so the back button doesn't return here
    navigation.replace('Drawer');
  }, [navigation]);

  return (
    <View style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" barStyle="dark-content" />
      <WebView
        source={{ html: sofiHtml }}
        style={styles.webview}
        scrollEnabled={false}
        showsVerticalScrollIndicator={false}
        showsHorizontalScrollIndicator={false}
        bounces={false}
        overScrollMode="never"
        scalesPageToFit={false}
      />
      <Animated.View
        entering={FadeInDown.delay(1000).duration(800).springify()}
        style={[styles.buttonContainer, { width: width > 500 ? 300 : '85%' }]}
      >
        <TouchableOpacity
          activeOpacity={0.8}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          onPress={handleContinue}
        >
          <Animated.View style={[styles.glassButton, buttonAnimatedStyle]}>
            <View style={styles.glassShine} />
            <Text style={styles.buttonText}>Continue</Text>
            <Text style={styles.buttonArrow}>→</Text>
          </Animated.View>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f4f7', // matches HTML background
  },
  webview: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  buttonContainer: {
    position: 'absolute',
    bottom: 50,
    alignSelf: 'center',
    zIndex: 100,
  },
  glassButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    paddingHorizontal: 24,
    borderRadius: 30,
    // Glassmorphism effect
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.6)',
    // Shadow for depth
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 5,
    overflow: 'hidden',
  },
  glassShine: {
    position: 'absolute',
    top: 0,
    left: '10%',
    right: '10%',
    height: '40%',
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
    borderBottomLeftRadius: 50,
    borderBottomRightRadius: 50,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    letterSpacing: 0.5,
    marginRight: 8,
  },
  buttonArrow: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
    marginTop: -2,
  },
});

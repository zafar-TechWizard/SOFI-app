import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { CardDetailScreen } from '../screens/CardDetailScreen';
import { RootStackParamList } from './types';
import { OnboardingScreen } from '../screens/OnboardingScreen';
import { DrawerNavigator } from './DrawerNavigator';

const Stack = createNativeStackNavigator<RootStackParamList>();

export const AppNavigator: React.FC = () => (
  <Stack.Navigator 
    initialRouteName="Onboarding"
    screenOptions={{ headerShown: false, animation: 'fade' }}
  >
    <Stack.Screen name="Onboarding" component={OnboardingScreen} />
    <Stack.Screen name="Drawer" component={DrawerNavigator} />
    <Stack.Screen name="CardDetail" component={CardDetailScreen} />
  </Stack.Navigator>
);

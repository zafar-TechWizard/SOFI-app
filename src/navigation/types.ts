import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { FileCardPayload } from '../types/sdui';

export type RootStackParamList = {
  Onboarding: undefined;
  Drawer: undefined;
  CardDetail: { card: FileCardPayload };
};

export type MainNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Drawer'>;
export type CardDetailRouteProp = RouteProp<RootStackParamList, 'CardDetail'>;

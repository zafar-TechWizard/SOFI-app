/**
 * Global navigation ref — allows navigating from outside the React tree
 * (FCM message handlers, background tasks, etc.)
 */
import { createNavigationContainerRef } from '@react-navigation/native';
import { RootStackParamList } from './types';
import { FileCardPayload } from '../types/sdui';

export const navigationRef = createNavigationContainerRef<RootStackParamList>();

export function navigateToCard(card: FileCardPayload | Record<string, unknown>) {
  if (!navigationRef.isReady()) return;
  // Only navigate to detail view for file cards that have a detail screen
  const fileCard = card as FileCardPayload;
  if (fileCard?.subtype && ['markdown', 'text', 'pdf'].includes(fileCard.subtype)) {
    navigationRef.navigate('CardDetail', { card: fileCard });
  }
  // Other card types (alert, reminder, action) don't have a detail screen — silently ignore
}

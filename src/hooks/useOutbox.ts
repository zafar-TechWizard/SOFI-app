/**
 * src/hooks/useOutbox.ts
 *
 * Real-time listener to /sofi/outbox/ in Firebase Realtime Database.
 * Returns all undismissed cards, newest first.
 * Provides a dismiss() function that marks a card as read+dismissed in Firebase.
 */

import { useEffect, useState, useCallback } from 'react';
import { outboxRef } from '../services/firebase';
import { OutboxCard } from '../types/sdui';

interface UseOutboxResult {
  cards: OutboxCard[];
  dismiss: (cardId: string) => Promise<void>;
  isLoaded: boolean;
}

export function useOutbox(): UseOutboxResult {
  const [cards, setCards] = useState<OutboxCard[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    const ref = outboxRef().orderByChild('created_at');

    const handler = ref.on(
      'value',
      snapshot => {
        if (!active) return;
        const raw = snapshot.val() as Record<string, OutboxCard> | null;

        if (!raw) {
          setCards([]);
          setIsLoaded(true);
          return;
        }

        const list: OutboxCard[] = Object.values(raw)
          .filter(c => !c.dismissed)
          .sort((a, b) => b.created_at - a.created_at);

        setCards(list);
        setIsLoaded(true);
      },
      () => {
        // Firebase error (e.g. rules denied) — degrade silently
        setIsLoaded(true);
      },
    );

    return () => {
      active = false;
      ref.off('value', handler);
    };
  }, []);

  const dismiss = useCallback(async (cardId: string) => {
    try {
      await outboxRef().child(cardId).update({ dismissed: true, read: true });
    } catch {
      // best-effort — card stays visible until next render if write fails
    }
  }, []);

  return { cards, dismiss, isLoaded };
}

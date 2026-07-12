import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useTheme } from '../../theme/useTheme';
import { ActionConfirmPayload } from '../../types/sdui';
import { writeResponse } from '../../services/responseService';
import { triggerHaptic } from '../../utils/haptics';

const ACCENT = '#8B5CF6';
const YES_COLOR = '#10B981';
const NO_COLOR = '#EF4444';

interface Props {
  card: ActionConfirmPayload;
  onDismiss: () => void;
}

export const ActionConfirmCard: React.FC<Props> = ({ card, onDismiss }) => {
  const { colors: c, fonts } = useTheme();
  const [answering, setAnswering] = useState<'yes' | 'no' | null>(null);

  const handleAnswer = useCallback(
    async (answer: 'yes' | 'no') => {
      triggerHaptic('impactLight');
      setAnswering(answer);
      try {
        await writeResponse(card.card_id, answer);
      } catch {
        // best-effort
      } finally {
        onDismiss();
      }
    },
    [card.card_id, onDismiss],
  );

  return (
    <View style={[styles.card, { backgroundColor: c.card, borderColor: c.border }]}>
      {/* Rail */}
      <View style={[styles.rail, { backgroundColor: ACCENT }]} />

      <View style={styles.body}>
        {/* Badge */}
        <View style={styles.topRow}>
          <View style={[styles.badge, { backgroundColor: ACCENT + '18' }]}>
            <Text style={[styles.badgeText, { color: ACCENT, fontFamily: fonts.sans }]}>ACT</Text>
          </View>
          <View style={[styles.badge, { backgroundColor: ACCENT + '10' }]}>
            <Text style={[styles.badgeText, { color: ACCENT + 'AA', fontFamily: fonts.sans }]}>confirm</Text>
          </View>
        </View>

        {/* Title */}
        <Text style={[styles.title, { color: c.textPrimary, fontFamily: fonts.display }]}>{card.title}</Text>

        {/* Question */}
        <Text style={[styles.question, { color: c.textSecondary, fontFamily: fonts.sans }]}>{card.question}</Text>

        {/* Yes / No */}
        <View style={styles.btnRow}>
          <TouchableOpacity
            onPress={() => handleAnswer('yes')}
            disabled={answering !== null}
            style={[styles.btn, { backgroundColor: YES_COLOR + '12', borderColor: YES_COLOR + '30' }]}
            activeOpacity={0.75}
          >
            {answering === 'yes' ? (
              <ActivityIndicator size="small" color={YES_COLOR} />
            ) : (
              <Text style={[styles.btnText, { color: YES_COLOR, fontFamily: fonts.sans }]}>Yes</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => handleAnswer('no')}
            disabled={answering !== null}
            style={[styles.btn, { backgroundColor: NO_COLOR + '10', borderColor: NO_COLOR + '28' }]}
            activeOpacity={0.75}
          >
            {answering === 'no' ? (
              <ActivityIndicator size="small" color={NO_COLOR} />
            ) : (
              <Text style={[styles.btnText, { color: NO_COLOR, fontFamily: fonts.sans }]}>No</Text>
            )}
          </TouchableOpacity>
        </View>

        <Text style={[styles.hint, { color: c.textTertiary, fontFamily: fonts.sans }]}>
          SOFi is waiting for your answer
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    borderRadius: 16,
    borderWidth: 1,
    marginVertical: 8,
    overflow: 'hidden',
  },
  rail: { width: 3.5 },
  body: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 12,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  badge: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 5,
  },
  badgeText: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  title: {
    fontSize: 16,
    fontWeight: '400',
    letterSpacing: -0.2,
    lineHeight: 22,
  },
  question: {
    fontSize: 13.5,
    lineHeight: 21,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 10,
  },
  btn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 46,
  },
  btnText: {
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  hint: {
    fontSize: 11,
    fontStyle: 'italic',
  },
});

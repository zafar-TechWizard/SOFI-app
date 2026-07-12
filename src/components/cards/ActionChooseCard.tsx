import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useTheme } from '../../theme/useTheme';
import { ActionChoosePayload } from '../../types/sdui';
import { writeResponse } from '../../services/responseService';
import { triggerHaptic } from '../../utils/haptics';

const ACCENT = '#06B6D4';

interface Props {
  card: ActionChoosePayload;
  onDismiss: () => void;
}

export const ActionChooseCard: React.FC<Props> = ({ card, onDismiss }) => {
  const { colors: c, fonts } = useTheme();
  const [selected, setSelected] = useState<string | null>(null);

  const handleChoice = useCallback(
    async (option: string) => {
      triggerHaptic('impactLight');
      setSelected(option);
      try {
        await writeResponse(card.card_id, option);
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
            <Text style={[styles.badgeText, { color: ACCENT + 'AA', fontFamily: fonts.sans }]}>choose</Text>
          </View>
        </View>

        {/* Title */}
        <Text style={[styles.title, { color: c.textPrimary, fontFamily: fonts.display }]}>{card.title}</Text>

        {/* Optional question */}
        {card.question ? (
          <Text style={[styles.question, { color: c.textSecondary, fontFamily: fonts.sans }]}>{card.question}</Text>
        ) : null}

        {/* Options */}
        <View style={styles.optionsWrap}>
          {card.options.map((opt, idx) => {
            const isSelected = selected === opt;
            const isPending = selected !== null && !isSelected;
            return (
              <TouchableOpacity
                key={idx}
                onPress={() => handleChoice(opt)}
                disabled={selected !== null}
                activeOpacity={0.75}
                style={[
                  styles.optBtn,
                  {
                    backgroundColor: isSelected ? ACCENT + '20' : c.surface,
                    borderColor: isSelected ? ACCENT + '50' : c.border,
                    opacity: isPending ? 0.45 : 1,
                  },
                ]}
              >
                {isSelected && selected !== null ? (
                  <ActivityIndicator size="small" color={ACCENT} />
                ) : (
                  <Text
                    style={[
                      styles.optText,
                      { color: isSelected ? ACCENT : c.textSecondary, fontFamily: fonts.sans },
                    ]}
                  >
                    {opt}
                  </Text>
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={[styles.hint, { color: c.textTertiary, fontFamily: fonts.sans }]}>
          SOFi is waiting · tap to choose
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
  optionsWrap: {
    gap: 10,
  },
  optBtn: {
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 46,
  },
  optText: {
    fontSize: 14,
    fontWeight: '500',
    letterSpacing: 0.1,
  },
  hint: {
    fontSize: 11,
    fontStyle: 'italic',
  },
});

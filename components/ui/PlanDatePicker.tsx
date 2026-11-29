import Ionicons from '@expo/vector-icons/Ionicons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { mealFonts, mealRadius, mealSpace } from '../../constants/mealStyle';
import { useThemeColors } from '../../hooks/useThemeColors';
import { dateFromKey, formatMealDate, localDateKey, shiftMealDate } from '../../utils/mealDate';

type PlanDatePickerProps = {
  date: string;
  onChange: (date: string) => void;
};

export function PlanDatePicker({ date, onChange }: PlanDatePickerProps) {
  const { colors, effectiveMode } = useThemeColors();
  const [calendarOpen, setCalendarOpen] = useState(false);
  const label = formatMealDate(date);
  const hasCalendar = Platform.OS === 'android' || Platform.OS === 'ios';

  function stepDay(days: number) {
    setCalendarOpen(false);
    onChange(shiftMealDate(date, days));
  }

  return (
    <View>
      <View style={[styles.row, { backgroundColor: colors.actionSurface, borderColor: colors.border }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Previous day"
          onPress={() => stepDay(-1)}
          style={styles.arrow}
        >
          <Ionicons name="chevron-back" size={20} color={colors.onActionSurface} />
        </Pressable>
        <Pressable
          disabled={!hasCalendar}
          accessibilityRole={hasCalendar ? 'button' : 'text'}
          accessibilityLabel={hasCalendar ? `Choose date, ${label}` : label}
          accessibilityState={hasCalendar ? { expanded: calendarOpen } : undefined}
          onPress={() => setCalendarOpen((open) => !open)}
          style={styles.dateButton}
        >
          {hasCalendar && <Ionicons name="calendar-outline" size={20} color={colors.onActionSurface} />}
          <Text style={[styles.dateText, { color: colors.onActionSurface }]}>{label}</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Next day"
          onPress={() => stepDay(1)}
          style={styles.arrow}
        >
          <Ionicons name="chevron-forward" size={20} color={colors.onActionSurface} />
        </Pressable>
      </View>
      {calendarOpen && hasCalendar && (
        <DateTimePicker
          value={dateFromKey(date)}
          mode="date"
          {...(Platform.OS === 'ios'
            ? { display: 'inline' as const, themeVariant: effectiveMode }
            : { display: 'calendar' as const })}
          onChange={(event, selected) => {
            setCalendarOpen(false);
            if (event.type === 'set' && selected) {
              onChange(localDateKey(selected));
            }
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', borderRadius: mealRadius.control, borderWidth: 1 },
  arrow: { width: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  dateButton: { flex: 1, minHeight: 48, flexDirection: 'row', gap: mealSpace.sm, alignItems: 'center', justifyContent: 'center' },
  dateText: { flexShrink: 1, fontSize: 16, fontFamily: mealFonts.semibold, textAlign: 'center' },
});

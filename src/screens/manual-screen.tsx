import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button, RowButton } from '@/components/buttons';
import { CategoryChips } from '@/components/category-chips';
import { Icon } from '@/components/icon';
import { findCategory } from '@/components/log-card';
import { Card, FieldLabel, Page } from '@/components/page';
import { Segmented } from '@/components/segmented';
import { MinTouch, Palette } from '@/constants/theme';
import { addDays, formatFullDate, todayKey } from '@/lib/date';
import { useCategories } from '@/lib/categories';
import { addLog } from '@/lib/logs';
import { DIRECTION_OPTIONS, type Direction } from '@/lib/types';

type InputMode = 'range' | 'duration';

const INPUT_MODES = [
  { value: 'range', label: '開始・終了時刻' },
  { value: 'duration', label: '所要時間' },
] as const;

/** "08:10" → 490。不正な値は null */
function toMinutes(hhmm: string): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm.trim());
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  return h < 24 && min < 60 ? h * 60 + min : null;
}

export default function ManualScreen() {
  const categories = useCategories();
  const params = useLocalSearchParams<{ direction?: Direction }>();
  const [direction, setDirection] = useState<Direction>(params.direction ?? 'to_school');
  const today = todayKey();
  const [date, setDate] = useState(today);
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? '');
  const [pickingCategory, setPickingCategory] = useState(false);
  const [mode, setMode] = useState<InputMode>('range');
  const [start, setStart] = useState('08:10');
  const [end, setEnd] = useState('08:45');
  const [duration, setDuration] = useState('35');
  const [memo, setMemo] = useState('');

  const category = findCategory(categories, categoryId);
  const s = toMinutes(start);
  const e = toMinutes(end);
  const minutes =
    mode === 'range'
      ? s !== null && e !== null && e > s
        ? e - s
        : null
      : Number(duration) > 0
        ? Math.round(Number(duration))
        : null;

  const save = () => {
    if (minutes === null) return;
    const pad = (n: number) => String(n).padStart(2, '0');
    const hhmm = (m: number) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
    addLog({
      date,
      direction,
      categoryId: category.id,
      startTime: mode === 'range' && s !== null ? hhmm(s) : undefined,
      endTime: mode === 'range' && e !== null ? hhmm(e) : undefined,
      durationMinutes: minutes,
      memo: memo.trim(),
    });
    router.back();
  };

  return (
    <Page
      eyebrow="あとからでもかんたんに"
      title="手動で記録"
      showBack
      footer={<Button label="この内容で保存" onPress={save} disabled={minutes === null} />}>
      <Segmented options={DIRECTION_OPTIONS} value={direction} onChange={setDirection} showDot />

      <View style={styles.field}>
        <FieldLabel>日付</FieldLabel>
        <View style={styles.dateRow}>
          <DateArrow dir="left" onPress={() => setDate((d) => addDays(d, -1))} />
          <View style={styles.dateCenter}>
            <Text style={styles.value}>{formatFullDate(date)}</Text>
            {date === today ? (
              <Text style={styles.todayTag}>今日</Text>
            ) : (
              <Pressable hitSlop={8} onPress={() => setDate(today)}>
                <Text style={styles.link}>今日に戻す</Text>
              </Pressable>
            )}
          </View>
          <DateArrow
            dir="right"
            disabled={date >= today}
            onPress={() => setDate((d) => addDays(d, 1))}
          />
        </View>
      </View>

      <View style={styles.field}>
        <FieldLabel>活動カテゴリー</FieldLabel>
        <RowButton onPress={() => setPickingCategory((v) => !v)}>
          <View style={styles.categoryRow}>
            <View style={[styles.dot, { backgroundColor: category.color }]} />
            <Text style={[styles.value, { flex: 1 }]}>{category.name}</Text>
            <Text style={styles.link}>{pickingCategory ? '閉じる' : '変更'}</Text>
          </View>
        </RowButton>
        {pickingCategory && (
          <CategoryChips
            categories={categories}
            value={categoryId}
            onChange={(id) => {
              setCategoryId(id);
              setPickingCategory(false);
            }}
          />
        )}
      </View>

      <View style={styles.field}>
        <FieldLabel>時間の入力方法</FieldLabel>
        <Segmented options={INPUT_MODES} value={mode} onChange={setMode} />
      </View>

      {mode === 'range' ? (
        <View style={styles.timeRow}>
          <TimeBox label="開始" value={start} onChange={setStart} />
          <TimeBox label="終了" value={end} onChange={setEnd} />
        </View>
      ) : (
        <Card style={styles.timeBox}>
          <Text style={styles.timeLabel}>所要時間（分）</Text>
          <TextInput
            value={duration}
            onChangeText={setDuration}
            keyboardType="number-pad"
            style={styles.timeInput}
            maxLength={3}
          />
        </Card>
      )}

      <View style={styles.totalRow}>
        <FieldLabel>記録する時間</FieldLabel>
        <Text style={styles.total}>{minutes === null ? '--' : `${minutes} 分`}</Text>
      </View>

      <View style={styles.field}>
        <FieldLabel>メモ（任意）</FieldLabel>
        <TextInput
          value={memo}
          onChangeText={setMemo}
          placeholder="例：英単語を30個復習した"
          placeholderTextColor={Palette.textFaint}
          multiline
          maxLength={100}
          style={styles.memo}
        />
      </View>
    </Page>
  );
}

function DateArrow({
  dir,
  onPress,
  disabled,
}: {
  dir: 'left' | 'right';
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={dir === 'left' ? '前の日' : '次の日'}
      onPress={onPress}
      disabled={disabled}
      style={[styles.arrow, disabled && { opacity: 0.25 }]}>
      <Icon
        name={dir === 'left' ? 'chevron.left' : 'chevron.right'}
        size={16}
        color={Palette.primary}
        fallback={dir === 'left' ? '‹' : '›'}
      />
    </Pressable>
  );
}

function TimeBox({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <Card style={[styles.timeBox, { flex: 1 }]}>
      <Text style={styles.timeLabel}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        keyboardType="numbers-and-punctuation"
        placeholder="08:00"
        placeholderTextColor={Palette.textFaint}
        maxLength={5}
        style={styles.timeInput}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  field: { gap: 8 },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 56,
    borderRadius: 16,
    backgroundColor: Palette.surface,
    paddingHorizontal: 4,
  },
  dateCenter: { flex: 1, alignItems: 'center', gap: 2 },
  todayTag: { fontSize: 12, fontWeight: '700', color: Palette.primary },
  arrow: { width: MinTouch, height: MinTouch, alignItems: 'center', justifyContent: 'center' },
  value: { fontSize: 16, fontWeight: '600', color: Palette.text },
  categoryRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  link: { fontSize: 13, fontWeight: '700', color: Palette.primary },
  timeRow: { flexDirection: 'row', gap: 12 },
  timeBox: { gap: 2, paddingVertical: 12 },
  timeLabel: { fontSize: 12, color: Palette.textSub },
  timeInput: {
    fontSize: 32,
    fontWeight: '800',
    color: Palette.text,
    minHeight: MinTouch,
    fontVariant: ['tabular-nums'],
    padding: 0,
  },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  total: { fontSize: 20, fontWeight: '800', color: Palette.primary },
  memo: {
    minHeight: 88,
    backgroundColor: Palette.surface,
    borderRadius: 16,
    padding: 16,
    paddingTop: 14,
    fontSize: 15,
    color: Palette.text,
    textAlignVertical: 'top',
  },
});

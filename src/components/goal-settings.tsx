import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/page';
import { Switch } from '@/components/switch';
import { MinTouch, Palette } from '@/constants/theme';
import { findCategory, useCategories } from '@/lib/categories';
import { formatDuration } from '@/lib/date';
import { setStreakWeekdaysOnly, setWeeklyGoal, useGoalSettings } from '@/lib/goals';

/** 目標は 30 分きざみ（30分〜40時間） */
const STEP = 30;
const MIN_GOAL = STEP;
const MAX_GOAL = 40 * 60;
const DEFAULT_GOAL = 60;

/** カテゴリーごとの週の目標（カテゴリータブのデータから一覧を作る） */
export function WeeklyGoalSettings() {
  const stored = useCategories();
  const categories = stored.map((c) => findCategory(stored, c.id));
  const { weeklyGoals } = useGoalSettings();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState(DEFAULT_GOAL);

  const startEdit = (id: string) => {
    if (editingId === id) {
      setEditingId(null);
      return;
    }
    setEditingId(id);
    setDraft(weeklyGoals[id] ?? DEFAULT_GOAL);
  };

  const step = (delta: number) =>
    setDraft((d) => Math.min(MAX_GOAL, Math.max(MIN_GOAL, d + delta)));

  return (
    <Card style={styles.list}>
      {categories.map((c, i) => {
        const goal = weeklyGoals[c.id];
        const editing = editingId === c.id;
        return (
          <View key={c.id} style={i > 0 && styles.divider}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${c.name}の週の目標 ${goal ? formatDuration(goal) : '未設定'}`}
              onPress={() => startEdit(c.id)}
              style={({ pressed }) => [
                styles.item,
                (pressed || editing) && { backgroundColor: Palette.surfaceMuted },
              ]}>
              <View style={[styles.dot, { backgroundColor: c.color }]} />
              <Text style={styles.name} numberOfLines={1}>
                {c.name}
              </Text>
              <Text style={goal ? styles.value : styles.unset}>
                {goal ? `週 ${formatDuration(goal)}` : '未設定'}
              </Text>
              <Text style={styles.link}>{editing ? '閉じる' : goal ? '変更 ›' : '設定 ›'}</Text>
            </Pressable>

            {editing && (
              <View style={styles.editor}>
                <View style={styles.stepper}>
                  <StepButton
                    label="−"
                    a11y="30分減らす"
                    onPress={() => step(-STEP)}
                    disabled={draft <= MIN_GOAL}
                  />
                  <View style={{ flex: 1, alignItems: 'center' }}>
                    <Text style={styles.draftLabel}>1週間の目標</Text>
                    <Text style={styles.draft}>{formatDuration(draft)}</Text>
                  </View>
                  <StepButton
                    label="＋"
                    a11y="30分増やす"
                    onPress={() => step(STEP)}
                    disabled={draft >= MAX_GOAL}
                  />
                </View>
                <View style={styles.actions}>
                  {goal !== undefined && (
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => {
                        setWeeklyGoal(c.id, null);
                        setEditingId(null);
                      }}
                      style={styles.action}>
                      <Text style={styles.deleteText}>目標を削除</Text>
                    </Pressable>
                  )}
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => {
                      setWeeklyGoal(c.id, draft);
                      setEditingId(null);
                    }}
                    style={({ pressed }) => [
                      styles.action,
                      styles.save,
                      pressed && { backgroundColor: Palette.primaryPressed },
                    ]}>
                    <Text style={styles.saveText}>この目標にする</Text>
                  </Pressable>
                </View>
              </View>
            )}
          </View>
        );
      })}
    </Card>
  );
}

/** 連続記録を平日のみで数えるかの設定 */
export function StreakSettings() {
  const { streakWeekdaysOnly } = useGoalSettings();
  return (
    <Card>
      <View style={styles.switchRow}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={styles.cardTitle}>平日のみ数える</Text>
          <Text style={styles.sub}>
            オンにすると土日は数えず、記録がなくても連続が途切れません
          </Text>
        </View>
        <Switch
          value={streakWeekdaysOnly}
          onValueChange={setStreakWeekdaysOnly}
          trackColor={{ true: Palette.primary, false: Palette.surfaceMuted }}
        />
      </View>
    </Card>
  );
}

function StepButton({
  label,
  a11y,
  onPress,
  disabled,
}: {
  label: string;
  a11y: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11y}
      accessibilityState={{ disabled: !!disabled }}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.stepButton,
        pressed && { backgroundColor: Palette.primarySoft },
        disabled && { opacity: 0.3 },
      ]}>
      <Text style={styles.stepText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  list: { padding: 0, gap: 0, overflow: 'hidden' },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: Palette.border },
  item: {
    minHeight: 56,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  dot: { width: 12, height: 12, borderRadius: 6 },
  name: { flex: 1, fontSize: 16, fontWeight: '700', color: Palette.text },
  value: { fontSize: 14, fontWeight: '800', color: Palette.text },
  unset: { fontSize: 13, color: Palette.textFaint },
  link: { fontSize: 13, fontWeight: '700', color: Palette.primary, minWidth: 48, textAlign: 'right' },
  editor: { paddingHorizontal: 16, paddingBottom: 16, paddingTop: 4, gap: 12 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stepButton: {
    width: MinTouch,
    height: MinTouch,
    borderRadius: MinTouch / 2,
    backgroundColor: Palette.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: { fontSize: 22, fontWeight: '800', color: Palette.primary },
  draftLabel: { fontSize: 11, color: Palette.textSub },
  draft: { fontSize: 24, fontWeight: '800', color: Palette.text, fontVariant: ['tabular-nums'] },
  actions: { flexDirection: 'row', gap: 8, justifyContent: 'flex-end' },
  action: {
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  save: { backgroundColor: Palette.primary },
  saveText: { fontSize: 14, fontWeight: '700', color: Palette.onPrimary },
  deleteText: { fontSize: 14, fontWeight: '700', color: '#C0392B' },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44 },
  cardTitle: { fontSize: 15, fontWeight: '800', color: Palette.text },
  sub: { fontSize: 12, color: Palette.textSub },
});

import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button } from '@/components/buttons';
import { CategoryChips } from '@/components/category-chips';
import { ColorPicker } from '@/components/color-picker';
import { Icon } from '@/components/icon';
import { Card, FieldLabel, Note, Page } from '@/components/page';
import { Segmented } from '@/components/segmented';
import { CategoryColors, MinTouch, Palette } from '@/constants/theme';
import { addCategory, useCategories } from '@/lib/categories';
import { formatMonthDay, todayKey } from '@/lib/date';
import { startRide } from '@/lib/ride-timer';
import { DIRECTION_OPTIONS, type Direction } from '@/lib/types';

/** 「通学スタート」を押したあとに、行き／帰りとやったことを選ぶ画面 */
export default function StartScreen() {
  const categories = useCategories();
  const params = useLocalSearchParams<{ direction?: Direction }>();
  const [direction, setDirection] = useState<Direction>(
    params.direction === 'from_school' ? 'from_school' : 'to_school',
  );
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? '');

  // 新しいカテゴリーを作るフォーム（開いている間だけ表示）
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState<string>(CategoryColors[0]);

  const closeCreate = () => {
    setCreating(false);
    setNewName('');
    setNewColor(CategoryColors[0]);
  };

  const create = () => {
    const category = addCategory(newName, newColor);
    if (!category) return;
    setCategoryId(category.id); // 作ったカテゴリーをそのまま選ぶ
    closeCreate();
  };

  const selected = categories.some((c) => c.id === categoryId);

  const start = () => {
    if (!selected) return;
    startRide(direction, categoryId);
    router.back();
  };

  return (
    <Page
      eyebrow={formatMonthDay(todayKey())}
      title="通学スタート"
      showBack
      footer={
        <Button
          label="この内容でスタート"
          icon="play.fill"
          iconFallback="▶"
          onPress={start}
          disabled={!selected}
        />
      }>
      <Card style={styles.card}>
        <FieldLabel>行き／帰り</FieldLabel>
        <Segmented options={DIRECTION_OPTIONS} value={direction} onChange={setDirection} showDot />
      </Card>

      <Card style={styles.card}>
        <FieldLabel>やったこと</FieldLabel>
        <CategoryChips categories={categories} value={categoryId} onChange={setCategoryId} />
        <Text style={styles.hint}>計測中にも切り替えられます</Text>

        {creating ? (
          <View style={styles.form}>
            <View style={styles.formHead}>
              <Text style={styles.formTitle}>新しいカテゴリー</Text>
              <Pressable hitSlop={12} onPress={closeCreate}>
                <Text style={styles.link}>キャンセル</Text>
              </Pressable>
            </View>
            <TextInput
              value={newName}
              onChangeText={setNewName}
              placeholder="例：英会話"
              placeholderTextColor={Palette.textFaint}
              maxLength={12}
              autoFocus
              returnKeyType="done"
              onSubmitEditing={create}
              accessibilityLabel="カテゴリー名"
              style={styles.input}
            />
            <FieldLabel>表示カラー</FieldLabel>
            <ColorPicker value={newColor} onChange={setNewColor} />
            <View style={styles.preview}>
              <View style={[styles.swatch, { backgroundColor: newColor }]} />
              <Text style={styles.previewName} numberOfLines={1}>
                {newName.trim() || 'カテゴリー名'}
              </Text>
            </View>
            <Button
              variant="secondary"
              label="追加して選ぶ"
              icon="plus"
              iconFallback="+"
              onPress={create}
              disabled={!newName.trim()}
              style={styles.addButton}
            />
          </View>
        ) : (
          <Pressable
            accessibilityRole="button"
            onPress={() => setCreating(true)}
            style={({ pressed }) => [styles.newButton, pressed && { opacity: 0.6 }]}>
            <Icon name="plus" size={14} color={Palette.primary} fallback="+" />
            <Text style={styles.link}>カテゴリーを新しく作る</Text>
          </Pressable>
        )}
      </Card>

      <Note>アプリを閉じても計測は続きます</Note>
    </Page>
  );
}

const styles = StyleSheet.create({
  card: { gap: 10 },
  hint: { fontSize: 12, color: Palette.textSub },
  link: { fontSize: 14, fontWeight: '700', color: Palette.primary },
  newButton: {
    minHeight: MinTouch,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 14,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: Palette.primary,
  },
  form: {
    gap: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Palette.border,
    paddingTop: 12,
  },
  formHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  formTitle: { fontSize: 15, fontWeight: '800', color: Palette.text },
  input: {
    minHeight: MinTouch,
    backgroundColor: Palette.bg,
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 16,
    color: Palette.text,
  },
  preview: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  swatch: { width: 28, height: 28, borderRadius: 14 },
  previewName: { flex: 1, fontSize: 15, fontWeight: '700', color: Palette.text },
  addButton: { backgroundColor: Palette.primarySoft },
});

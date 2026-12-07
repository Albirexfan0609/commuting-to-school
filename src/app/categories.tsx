import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button } from '@/components/buttons';
import { ColorPicker } from '@/components/color-picker';
import { Card, FieldLabel, Page, SectionTitle } from '@/components/page';
import { CategoryColors, FontSize, MinTouch, Palette, Radius, Space } from '@/constants/theme';
import {
  addCategory,
  findCategory,
  removeCategory,
  updateCategory,
  useCategories,
} from '@/lib/categories';
import { confirmAction } from '@/lib/confirm';
import type { Category } from '@/lib/types';

export default function CategoriesScreen() {
  // 端末に保存したカテゴリー（ここでの変更は全画面に反映される）
  // 色が未設定のものは自動の色にした状態で表示・編集する
  const stored = useCategories();
  const categories = stored.map((c) => findCategory(stored, c.id));
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [color, setColor] = useState<string>(CategoryColors[0]);

  const startEdit = (c: Category) => {
    setEditingId(c.id);
    setName(c.name);
    setColor(c.color);
  };

  const reset = () => {
    setEditingId(null);
    setName('');
    setColor(CategoryColors[0]);
  };

  const submit = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    if (editingId) {
      updateCategory(editingId, { name: trimmed, color });
    } else {
      addCategory(trimmed, color);
    }
    reset();
  };

  const remove = () => {
    if (!editingId) return;
    const id = editingId;
    confirmAction(
      'このカテゴリーを削除しますか？',
      'これまでの記録は「その他（削除済み）」として表示されます',
      '削除',
      () => {
        removeCategory(id);
        reset();
      },
    );
  };

  return (
    <Page
      eyebrow="自分に合った過ごし方を"
      title="カテゴリー"
      right={
        <Image
          source={require('@/assets/images/character-categories.png')}
          style={styles.character}
          contentFit="contain"
          accessible={false}
          pointerEvents="none"
        />
      }
      footer={
        <Button
          label={editingId ? '変更を保存' : 'カテゴリーを追加'}
          icon={editingId ? 'checkmark' : 'plus'}
          iconFallback={editingId ? '✓' : '+'}
          onPress={submit}
          disabled={!name.trim()}
        />
      }>
      <Text style={styles.lead}>よく使う過ごし方を自分らしく</Text>

      <Card style={styles.list}>
        {categories.map((c, i) => (
          <Pressable
            key={c.id}
            onPress={() => startEdit(c)}
            style={({ pressed }) => [
              styles.item,
              i > 0 && styles.divider,
              (pressed || editingId === c.id) && { backgroundColor: Palette.surfaceMuted },
            ]}>
            <View style={[styles.dot, { backgroundColor: c.color }]} />
            <Text style={styles.name}>{c.name}</Text>
            <Text style={styles.link}>編集 ›</Text>
          </Pressable>
        ))}
      </Card>

      <SectionTitle
        right={
          editingId ? (
            <Pressable hitSlop={16} onPress={reset}>
              <Text style={styles.link}>キャンセル</Text>
            </Pressable>
          ) : undefined
        }>
        {editingId ? 'カテゴリーを編集' : 'カテゴリーを追加'}
      </SectionTitle>

      <Card>
        <FieldLabel>カテゴリー名</FieldLabel>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="例：英会話"
          placeholderTextColor={Palette.textFaint}
          maxLength={12}
          style={styles.input}
        />
        <FieldLabel>表示カラー</FieldLabel>
        <ColorPicker value={color} onChange={setColor} />
        {editingId && categories.length > 1 && (
          <Pressable onPress={remove} style={styles.delete}>
            <Text style={styles.deleteText}>このカテゴリーを削除</Text>
          </Pressable>
        )}
      </Card>
    </Page>
  );
}

const styles = StyleSheet.create({
  lead: { fontSize: FontSize.footnote, color: Palette.textSub, marginTop: -8 },
  // 396x512 の透過PNG。記録・振り返り・履歴と同じ高さ112・同じ位置（見出しの高さは変えない）
  character: { width: 87, height: 112, marginTop: -16, marginBottom: -46 },
  // キャラクターの下端（見出しから 46 はみ出す）がカードの上端にかからないよう少しだけ下げる
  list: { padding: 0, gap: 0, overflow: 'hidden', marginTop: 6 },
  item: {
    minHeight: 56,
    paddingHorizontal: Space.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.md,
  },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: Palette.border },
  dot: { width: 12, height: 12, borderRadius: 6 },
  name: { flex: 1, fontSize: FontSize.body, fontWeight: '700', color: Palette.text },
  link: { fontSize: FontSize.footnote, fontWeight: '700', color: Palette.primary },
  input: {
    minHeight: MinTouch,
    backgroundColor: Palette.bg,
    borderRadius: Radius.md,
    paddingHorizontal: Space.lg,
    fontSize: FontSize.body,
    color: Palette.text,
  },
  delete: { minHeight: MinTouch, alignItems: 'center', justifyContent: 'center' },
  deleteText: { fontSize: FontSize.callout, fontWeight: '700', color: Palette.danger },
});

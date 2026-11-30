import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button } from '@/components/buttons';
import { ColorPicker } from '@/components/color-picker';
import { Card, FieldLabel, Page, SectionTitle } from '@/components/page';
import { CategoryColors, MinTouch, Palette } from '@/constants/theme';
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
            <Pressable hitSlop={12} onPress={reset}>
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
        <View style={styles.preview}>
          <View style={[styles.swatch, { backgroundColor: color }]} />
          <Text style={styles.previewName} numberOfLines={1}>
            {name.trim() || 'カテゴリー名'}
          </Text>
          <Text style={styles.previewHex}>{color}</Text>
        </View>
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
  lead: { fontSize: 13, color: Palette.textSub, marginTop: -8 },
  list: { padding: 0, gap: 0, overflow: 'hidden' },
  item: {
    minHeight: 56,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: Palette.border },
  dot: { width: 12, height: 12, borderRadius: 6 },
  name: { flex: 1, fontSize: 16, fontWeight: '700', color: Palette.text },
  link: { fontSize: 13, fontWeight: '700', color: Palette.primary },
  input: {
    minHeight: MinTouch,
    backgroundColor: Palette.bg,
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 16,
    color: Palette.text,
  },
  preview: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  swatch: { width: 32, height: 32, borderRadius: 16 },
  previewName: { flex: 1, fontSize: 15, fontWeight: '700', color: Palette.text },
  previewHex: { fontSize: 13, color: Palette.textSub, fontVariant: ['tabular-nums'] },
  delete: { minHeight: MinTouch, alignItems: 'center', justifyContent: 'center' },
  deleteText: { fontSize: 14, fontWeight: '700', color: '#C0392B' },
});

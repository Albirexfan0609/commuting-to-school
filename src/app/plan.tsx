import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button, IconButton } from '@/components/buttons';
import { StreakSettings, WeeklyGoalSettings } from '@/components/goal-settings';
import { Card, FieldLabel, Note, Page, SectionTitle } from '@/components/page';
import { Switch } from '@/components/switch';
import { Palette } from '@/constants/theme';
import { showAlert } from '@/lib/confirm';
import { addDays, formatMonthDay, todayKey } from '@/lib/date';

/** 通知時刻の初期値（保存と通知は Step 3 で実装） */
const DEFAULT_NOTIFY_TIME = '07:50';

const MAX_LENGTH = 100;

export default function PlanScreen() {
  const targetDate = addDays(todayKey(), 1);
  const [content, setContent] = useState('');
  const [enabled, setEnabled] = useState(true);
  const [hour, minute] = DEFAULT_NOTIFY_TIME.split(':');

  const save = () => {
    showAlert('保存（ダミー）', '※ 保存と通知の予約は Step 3 で実装します');
  };

  return (
    <Page
      eyebrow="明日の自分にひとこと"
      title="明日のプラン"
      right={
        <IconButton
          icon="square.grid.2x2"
          fallback="▦"
          label="カテゴリー編集"
          onPress={() => router.navigate('/categories')}
        />
      }
      footer={<Button label="プランと通知を保存" onPress={save} disabled={!content.trim()} />}>
      <Card muted style={styles.tomorrow}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={styles.kicker}>TOMORROW</Text>
          <Text style={styles.tomorrowTitle}>{formatMonthDay(targetDate)}の登校</Text>
        </View>
        <Text style={styles.kickerSub}>あと1日</Text>
      </Card>

      <View style={{ gap: 8 }}>
        <FieldLabel>明日やること</FieldLabel>
        <Card style={{ gap: 4 }}>
          <TextInput
            value={content}
            onChangeText={setContent}
            placeholder="例：英単語を30個復習する"
            placeholderTextColor={Palette.textFaint}
            multiline
            maxLength={MAX_LENGTH}
            style={styles.input}
          />
          <Text style={styles.counter}>
            {content.length} / {MAX_LENGTH}
          </Text>
        </Card>
      </View>

      <Card>
        <View style={styles.switchRow}>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={styles.cardTitle}>通知でお知らせ</Text>
            <Text style={styles.sub}>明日のこの時間に通知します</Text>
          </View>
          <Switch
            value={enabled}
            onValueChange={setEnabled}
            trackColor={{ true: Palette.primary, false: Palette.surfaceMuted }}
          />
        </View>
        <View style={styles.divider} />
        <View style={[styles.switchRow, !enabled && { opacity: 0.4 }]}>
          <Text style={[styles.sub, { flex: 1 }]}>通知時刻</Text>
          <Text style={styles.time}>
            {hour} : {minute}
          </Text>
          <Pressable hitSlop={12} disabled={!enabled}>
            <Text style={styles.link}>変更</Text>
          </Pressable>
        </View>
      </Card>

      {enabled && (
        <Card muted style={{ gap: 4 }}>
          <View style={styles.previewHeader}>
            <Text style={styles.previewApp}>通学ノート</Text>
            <Text style={styles.sub}>明日 {Number(hour)}:{minute}</Text>
          </View>
          <Text style={styles.cardTitle} numberOfLines={2}>
            今日の通学{content.trim() || '…'}
          </Text>
          <Text style={styles.sub}>あなたが決めた小さな一歩から</Text>
        </Card>
      )}

      <Note>※ 初回はiOSの通知許可が必要です</Note>

      <View style={styles.section}>
        <SectionTitle>週の目標</SectionTitle>
        <Text style={styles.sectionLead}>
          カテゴリーごとに1週間（月〜日）の目標時間を決めて、ホームと振り返りで達成度を確認できます。設定はすぐに保存されます
        </Text>
        <WeeklyGoalSettings />
      </View>

      <View style={styles.section}>
        <SectionTitle>連続記録</SectionTitle>
        <StreakSettings />
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  tomorrow: { flexDirection: 'row', alignItems: 'center' },
  kicker: { fontSize: 11, fontWeight: '800', color: Palette.primary, letterSpacing: 1 },
  kickerSub: { fontSize: 12, fontWeight: '700', color: Palette.primary },
  tomorrowTitle: { fontSize: 20, fontWeight: '800', color: Palette.text },
  input: { fontSize: 18, fontWeight: '700', color: Palette.text, minHeight: 56, padding: 0 },
  counter: { fontSize: 11, color: Palette.textFaint, textAlign: 'right' },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44 },
  cardTitle: { fontSize: 15, fontWeight: '800', color: Palette.text },
  sub: { fontSize: 12, color: Palette.textSub },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: Palette.border },
  time: { fontSize: 32, fontWeight: '800', color: Palette.text, fontVariant: ['tabular-nums'] },
  link: { fontSize: 13, fontWeight: '700', color: Palette.primary },
  previewHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  previewApp: { fontSize: 12, fontWeight: '800', color: Palette.primary },
  section: { gap: 12, marginTop: 8 },
  sectionLead: { fontSize: 12, color: Palette.textSub, marginTop: -4 },
});

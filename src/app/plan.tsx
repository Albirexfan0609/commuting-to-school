import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button } from '@/components/buttons';
import { StreakSettings, WeeklyGoalSettings } from '@/components/goal-settings';
import { Card, FieldLabel, Note, Page, SectionTitle } from '@/components/page';
import { Switch } from '@/components/switch';
import { FontSize, Palette, Space } from '@/constants/theme';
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
        <Image
          source={require('@/assets/images/character-plan.png')}
          style={styles.character}
          contentFit="contain"
          accessible={false}
          pointerEvents="none"
        />
      }
      footer={<Button label="プランと通知を保存" onPress={save} disabled={!content.trim()} />}>
      <Card muted style={styles.tomorrow}>
        <View style={styles.kickerRow}>
          <Text style={styles.kicker}>TOMORROW</Text>
          <Text style={styles.kickerSub}>明日の登校</Text>
        </View>
        {/* 日付は横幅いっぱいを使って大きく表示する */}
        <Text style={styles.tomorrowTitle} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
          {formatMonthDay(targetDate)}
        </Text>
      </Card>

      <View style={{ gap: Space.sm }}>
        <FieldLabel>明日やること</FieldLabel>
        <Card style={{ gap: Space.xs }}>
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
          <View style={{ flex: 1, gap: Space.xxs }}>
            <Text style={styles.cardTitle}>通知でお知らせ</Text>
            <Text style={styles.sub}>明日のこの時間に通知します</Text>
          </View>
          <Switch
            value={enabled}
            onValueChange={setEnabled}
            trackColor={{ true: Palette.primary, false: Palette.border }}
          />
        </View>
        <View style={styles.divider} />
        <View style={[styles.switchRow, !enabled && { opacity: 0.4 }]}>
          <Text style={[styles.sub, { flex: 1 }]}>通知時刻</Text>
          <Text style={styles.time}>
            {hour} : {minute}
          </Text>
          <Pressable hitSlop={16} disabled={!enabled}>
            <Text style={styles.link}>変更</Text>
          </Pressable>
        </View>
      </Card>

      {enabled && (
        <Card muted style={{ gap: Space.xs }}>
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
  // 426x512 の透過PNG。記録・振り返り・履歴・カテゴリーと同じ高さ112・同じ位置（見出しの高さは変えない）
  character: { width: 93, height: 112, marginTop: -16, marginBottom: -46 },
  // 横幅いっぱいのカードなので、キャラクターの下端（見出しから 46 はみ出す）と重ならないよう下げる（振り返りと同じ 30）
  tomorrow: { gap: Space.xs, marginTop: 30 },
  kickerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  kicker: { fontSize: FontSize.micro, fontWeight: '800', color: Palette.primary, letterSpacing: 1 },
  kickerSub: { fontSize: FontSize.caption, fontWeight: '700', color: Palette.primary },
  tomorrowTitle: {
    fontSize: FontSize.title3,
    fontWeight: '800',
    color: Palette.text,
    fontVariant: ['tabular-nums'],
  },
  input: { fontSize: FontSize.headline, fontWeight: '700', color: Palette.text, minHeight: 56, padding: 0 },
  counter: { fontSize: FontSize.micro, color: Palette.textFaint, textAlign: 'right' },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: Space.md, minHeight: 44 },
  cardTitle: { fontSize: FontSize.body, fontWeight: '800', color: Palette.text },
  sub: { fontSize: FontSize.caption, color: Palette.textSub },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: Palette.border },
  time: { fontSize: FontSize.display, fontWeight: '800', color: Palette.text, fontVariant: ['tabular-nums'] },
  link: { fontSize: FontSize.footnote, fontWeight: '700', color: Palette.primary },
  previewHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  previewApp: { fontSize: FontSize.caption, fontWeight: '800', color: Palette.primary },
  section: { gap: Space.md, marginTop: Space.sm },
  sectionLead: { fontSize: FontSize.caption, color: Palette.textSub, marginTop: -4 },
});

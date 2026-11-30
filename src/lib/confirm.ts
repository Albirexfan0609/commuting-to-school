import { Alert, Platform } from 'react-native';

/** 確認ダイアログ（Web は window.confirm） */
export function confirmAction(title: string, message: string, okLabel: string, onOk: () => void) {
  if (Platform.OS === 'web') {
    if (window.confirm(`${title}\n${message}`)) onOk();
    return;
  }
  Alert.alert(title, message, [
    { text: 'キャンセル', style: 'cancel' },
    { text: okLabel, style: 'destructive', onPress: onOk },
  ]);
}

/** お知らせダイアログ（react-native-web の Alert.alert は何も表示しないため、Web は window.alert） */
export function showAlert(title: string, message?: string) {
  if (Platform.OS === 'web') {
    window.alert(message ? `${title}\n${message}` : title);
    return;
  }
  Alert.alert(title, message);
}

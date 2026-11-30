import { Redirect } from 'expo-router';

/**
 * 以前のタイマー画面の URL。計測はホーム画面で行うようになったため、
 * 古いリンクから開かれた場合はホームに戻す。
 */
export default function TimerRedirect() {
  return <Redirect href="/" />;
}

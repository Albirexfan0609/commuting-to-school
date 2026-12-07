import { ScrollViewStyleReset, useServerDocumentContext } from 'expo-router/html';
import type { ReactNode } from 'react';

import { ThemeColors, themeCss } from '@/constants/colors';

/**
 * Web 版の HTML（サーバーでのみ実行。iPhone アプリには影響しない）。
 * - lang="ja" で日本語フォントを正しく選ばせる
 * - viewport-fit=cover で iPhone の Safari でも下端の安全領域を取得できるようにする
 */
export default function Root({ children }: { children: ReactNode }) {
  const { headNodes, bodyNodes, htmlAttributes, bodyAttributes } = useServerDocumentContext();
  return (
    <html lang="ja" {...htmlAttributes}>
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, viewport-fit=cover"
        />
        <meta name="theme-color" content={ThemeColors.light.bg} />
        {/* 色の CSS 変数（最初の表示から明るい配色にする） */}
        <style id="theme-vars" dangerouslySetInnerHTML={{ __html: themeCss() }} />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <ScrollViewStyleReset />
        {headNodes}
      </head>
      <body {...bodyAttributes}>
        {children}
        {bodyNodes}
      </body>
    </html>
  );
}

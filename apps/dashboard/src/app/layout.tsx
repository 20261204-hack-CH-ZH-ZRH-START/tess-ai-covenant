import { getDashboardPublicConfig } from '../lib/config.ts';
import { ZENO_THEME_META } from '../lib/themeTokens.ts';

export interface RootLayoutProps {
  readonly theme?: 'dark' | 'light';
  readonly children?: JSX.Element;
}

export function RootLayout(props: RootLayoutProps): JSX.Element {
  const config = getDashboardPublicConfig();
  const activeTheme = props.theme ?? config.defaultTheme;

  return (
    <html lang="en" data-theme={activeTheme}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content={ZENO_THEME_META[activeTheme]} />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <link rel="manifest" href="/manifest.json" />
        <title>{config.appTitle}</title>
      </head>
      <body>{props.children}</body>
    </html>
  );
}

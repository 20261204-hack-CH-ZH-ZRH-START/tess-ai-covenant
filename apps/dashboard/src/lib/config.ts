export interface DashboardPublicConfig {
  readonly appTitle: string;
  readonly gatewayBaseUrl: string;
  readonly defaultTheme: 'dark' | 'light';
}

interface GlobalWithProcess {
  readonly process?: {
    readonly env?: Readonly<Record<string, string | undefined>>;
  };
}

export function getDashboardPublicConfig(): DashboardPublicConfig {
  const env = (globalThis as unknown as GlobalWithProcess).process?.env ?? {};
  const gatewayBaseUrl = env.NEXT_PUBLIC_COVENANT_GATEWAY_URL ?? '';
  const rawTheme = env.NEXT_PUBLIC_TESS_DEFAULT_THEME;
  return {
    appTitle: env.NEXT_PUBLIC_TESS_COVENANT_TITLE ?? 'Tess OpenClaw & NemoClaw Governance Cockpit',
    gatewayBaseUrl: gatewayBaseUrl.replace(/\/+$/, ''),
    defaultTheme: rawTheme === 'light' ? 'light' : 'dark',
  };
}

export interface OpenClawPlugin {
  readonly id: string;
  readonly version: string;
  readonly category: string;
  describe(): string;
}

export const rustCoreAgentPlugin: OpenClawPlugin = {
  id: 'rust-core-agent',
  version: '1.0.0',
  category: 'execution-bridge',
  describe: () => 'Bridges sanitized DecisionRequestEnvelope calls to tess-ai-core with W3C traceparent.',
};

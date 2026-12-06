export function selectInferenceTier(params: {
  readonly conformalSetSize: number;
  readonly requiresMultilingualSynthesis: boolean;
  readonly systemOneModel: string;
  readonly systemTwoModel: string;
}): { readonly tier: string; readonly model: string } {
  if (params.conformalSetSize > 1 || params.requiresMultilingualSynthesis) {
    return { tier: 'System-Two Sovereign Deliberation', model: params.systemTwoModel };
  }
  return { tier: 'System-One Fast Calibrated', model: params.systemOneModel };
}

export const inferenceRouterPlugin = {
  id: 'inference-router',
  version: '1.0.0',
  category: 'routing',
  selectInferenceTier,
};

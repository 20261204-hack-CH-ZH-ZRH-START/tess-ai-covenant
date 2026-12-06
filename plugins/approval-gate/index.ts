export const approvalGatePlugin = {
  id: 'approval-gate',
  version: '1.0.0',
  category: 'governance',
  protectedTargets: ['rule_pack_update', 'learned_skill', 'booklet_override', 'webhook_egress'] as const,
};

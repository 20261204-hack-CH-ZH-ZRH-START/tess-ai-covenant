import { sanitizeUserPrompt, enforcePreResponseGuardrails } from '../../packages/guardrails-client/src/index.ts';

export const guardrailsEnforcerPlugin = {
  id: 'guardrails-enforcer',
  version: '1.0.0',
  category: 'safety',
  sanitizeUserPrompt,
  enforcePreResponseGuardrails,
};

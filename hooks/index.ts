export { runUserPromptSubmitHook } from './user-prompt-submit/index.ts';
export { runPreToolUseHook } from './pre-tool-use/index.ts';
export { runPostToolUseHook } from './post-tool-use/index.ts';
export { runPreResponseHook } from './pre-response/index.ts';
export {
  runSessionEndHook,
  touchEphemeralSession,
  sweepExpiredRamSessions,
  getActiveEphemeralSessionCount,
} from './session-end/index.ts';

export const LIFECYCLE_HOOK_IDS = [
  'user-prompt-submit',
  'pre-tool-use',
  'post-tool-use',
  'pre-response',
  'session-end',
] as const;

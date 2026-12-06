export interface ValidationResult<T> {
  readonly ok: boolean;
  readonly data?: T;
  readonly errors: readonly string[];
}

export interface GatewayChatInput {
  readonly sessionId: string;
  readonly message: string;
  readonly canton: string;
  readonly locale: string;
  readonly evaluationDate?: string;
  readonly bookletId?: string;
  readonly redFlags: readonly string[];
  readonly triggers: readonly string[];
  readonly stream: boolean;
}

export type ApprovalTargetType =
  | 'rule_pack_update'
  | 'learned_skill'
  | 'booklet_override'
  | 'webhook_egress';

export interface ApprovalDecisionInput {
  readonly decision: 'approve' | 'reject';
  readonly reviewer: string;
  readonly rationale: string;
  readonly targetType?: ApprovalTargetType;
}

const SWISS_CANTONS = new Set([
  'AG', 'AI', 'AR', 'BE', 'BL', 'BS', 'FR', 'GE', 'GL', 'GR', 'JU', 'LU', 'NE',
  'NW', 'OW', 'SG', 'SH', 'SO', 'SZ', 'TG', 'TI', 'UR', 'VD', 'VS', 'ZG', 'ZH',
]);

const ALLOWED_LOCALES = new Set(['DE', 'FR', 'IT', 'EN', 'ES']);
const ALLOWED_CHAT_KEYS = new Set([
  'sessionId', 'message', 'canton', 'locale', 'evaluationDate',
  'bookletId', 'redFlags', 'triggers', 'stream',
]);
const ALLOWED_APPROVAL_KEYS = new Set(['decision', 'reviewer', 'rationale', 'targetType']);

function isPlainObject(input: unknown): input is Record<string, unknown> {
  return typeof input === 'object' && input !== null && !Array.isArray(input);
}

export function validateChatRequest(
  payload: unknown,
  defaultCanton: string,
): ValidationResult<GatewayChatInput> {
  if (!isPlainObject(payload)) {
    return { ok: false, errors: ['Request body must be a JSON object'] };
  }
  const errors: string[] = [];
  for (const key of Object.keys(payload)) {
    if (!ALLOWED_CHAT_KEYS.has(key)) {
      errors.push(`Unknown field rejected by strict schema: ${key}`);
    }
  }
  const message = typeof payload.message === 'string' ? payload.message.trim() : '';
  if (message.length === 0 || message.length > 8000) {
    errors.push('Field "message" must be a non-empty string up to 8000 characters');
  }
  const sessionId = typeof payload.sessionId === 'string' && payload.sessionId.trim().length > 0
    ? payload.sessionId.trim().slice(0, 128)
    : 'ephemeral-counter-session';
  const canton = (typeof payload.canton === 'string' ? payload.canton : defaultCanton).trim().toUpperCase();
  if (!SWISS_CANTONS.has(canton)) {
    errors.push(`Field "canton" must be one of the 26 Swiss canton codes, received "${canton}"`);
  }
  const locale = (typeof payload.locale === 'string' ? payload.locale : 'DE').trim().toUpperCase();
  if (!ALLOWED_LOCALES.has(locale)) {
    errors.push(`Field "locale" must be one of DE, FR, IT, EN, ES`);
  }
  const redFlags = Array.isArray(payload.redFlags)
    ? payload.redFlags.filter((item): item is string => typeof item === 'string').slice(0, 16)
    : [];
  const triggers = Array.isArray(payload.triggers)
    ? payload.triggers.filter((item): item is string => typeof item === 'string').slice(0, 24)
    : [];
  if (errors.length > 0) {
    return { ok: false, errors };
  }
  return {
    ok: true,
    errors: [],
    data: {
      sessionId,
      message,
      canton,
      locale,
      evaluationDate: typeof payload.evaluationDate === 'string' ? payload.evaluationDate : undefined,
      bookletId: typeof payload.bookletId === 'string' ? payload.bookletId : undefined,
      redFlags,
      triggers,
      stream: Boolean(payload.stream),
    },
  };
}

export function validateApprovalDecisionRequest(payload: unknown): ValidationResult<ApprovalDecisionInput> {
  if (!isPlainObject(payload)) {
    return { ok: false, errors: ['Approval body must be a JSON object'] };
  }
  const errors: string[] = [];
  for (const key of Object.keys(payload)) {
    if (!ALLOWED_APPROVAL_KEYS.has(key)) {
      errors.push(`Unknown field rejected by strict schema: ${key}`);
    }
  }
  if (payload.decision !== 'approve' && payload.decision !== 'reject') {
    errors.push('Field "decision" must be "approve" or "reject"');
  }
  const reviewer = typeof payload.reviewer === 'string' ? payload.reviewer.trim() : '';
  if (reviewer.length < 2 || reviewer.length > 120) {
    errors.push('Field "reviewer" must be 2..120 characters');
  }
  const rationale = typeof payload.rationale === 'string' ? payload.rationale.trim() : '';
  if (rationale.length < 4 || rationale.length > 1000) {
    errors.push('Field "rationale" must be 4..1000 characters');
  }
  if (errors.length > 0) {
    return { ok: false, errors };
  }
  return {
    ok: true,
    errors: [],
    data: {
      decision: payload.decision as 'approve' | 'reject',
      reviewer,
      rationale,
      targetType: typeof payload.targetType === 'string' ? (payload.targetType as ApprovalTargetType) : undefined,
    },
  };
}

export function isSafeExternalUrl(candidate: string): boolean {
  try {
    const parsed = new URL(candidate);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

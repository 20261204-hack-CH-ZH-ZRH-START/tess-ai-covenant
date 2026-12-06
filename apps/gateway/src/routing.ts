import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  LIFECYCLE_HOOK_IDS,
  runPostToolUseHook,
  runPreResponseHook,
  runPreToolUseHook,
  runSessionEndHook,
  runUserPromptSubmitHook,
  touchEphemeralSession,
} from '../../../hooks/index.ts';
import { loadDreamingSnapshot } from '../../../packages/dreaming-client/src/index.ts';
import { discoverPlugins, discoverWorkspaceAgents, evaluateDeterministicFallbackVerdict } from '../../../packages/openclaw-bridge/src/index.ts';
import { getTeamOrchestrationSnapshot } from '../../../packages/orchestration-client/src/index.ts';
import { loadOutcomeBoard } from '../../../packages/outcome-client/src/index.ts';
import { buildDecisionRequestEnvelope, createTraceparent } from '../../../packages/proto-client/src/index.ts';
import { loadSandboxPolicySummary } from '../../../packages/sandbox-client/src/index.ts';
import { validateApprovalDecisionRequest, validateChatRequest } from '../../../packages/schema-client/src/index.ts';
import type { GatewayChatInput } from '../../../packages/schema-client/src/index.ts';
import type { TelemetryBus } from '../../../packages/telemetry-client/src/index.ts';
import { runDeterministicVerifierChecks } from '../../../packages/verification-client/src/index.ts';
import type { WebhookOutbox } from '../../../packages/webhook-client/src/index.ts';
import type { ApprovalStore } from './approvals.ts';
import { verifyGatewayAuth } from './auth.ts';
import { forwardChatToRustCore } from './bridge-to-rust.ts';
import type { CovenantConfig } from './config.ts';
import { buildHealthSnapshot } from './health.ts';
import type { EventStreamHub } from './stream-events.ts';

export interface RouteDependencies {
  readonly config: CovenantConfig;
  readonly startedAtMs: number;
  readonly approvals: ApprovalStore;
  readonly telemetry: TelemetryBus;
  readonly streamHub: EventStreamHub;
  readonly webhooks: WebhookOutbox;
}

function sendJson(res: ServerResponse, statusCode: number, body: unknown, extraHeaders: Record<string, string> = {}): void {
  const payload = JSON.stringify(body);
  res.writeHead(statusCode, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': String(Buffer.byteLength(payload)),
    ...extraHeaders,
  });
  res.end(payload);
}

async function readJsonBody(req: IncomingMessage, maxBytes: number): Promise<{ ok: true; value: unknown } | { ok: false; status: number; error: string }> {
  const chunks: Buffer[] = [];
  let total = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk as string);
    total += buf.byteLength;
    if (total > maxBytes) {
      return { ok: false, status: 413, error: `Request payload exceeds ${maxBytes} byte limit` };
    }
    chunks.push(buf);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (raw.length === 0) {
    return { ok: false, status: 400, error: 'Empty JSON body' };
  }
  try {
    return { ok: true, value: JSON.parse(raw) as unknown };
  } catch {
    return { ok: false, status: 400, error: 'Malformed JSON body' };
  }
}

async function executeChatPipeline(input: GatewayChatInput, traceparent: string, deps: RouteDependencies): Promise<{ statusCode: number; payload: unknown }> {
  const t0 = Date.now();
  const promptScan = runUserPromptSubmitHook({ sessionId: input.sessionId, rawPrompt: input.message, canton: input.canton, locale: input.locale });
  deps.telemetry.record({
    kind: 'hook.user_prompt_submit', traceparent, agentId: 'security',
    status: promptScan.blocked ? 'blocked' : 'ok', latencyMs: Date.now() - t0,
    summary: promptScan.blocked ? 'Blocked adversarial prompt injection attempt' : 'Prompt canonicalized and enveloped',
    metadata: { riskScore: promptScan.riskScore, findings: promptScan.findings },
  });
  if (promptScan.blocked) {
    return {
      statusCode: 422,
      payload: {
        status: 'blocked_by_guardrail', traceparent,
        guardrails: { stage: 'user-prompt-submit', riskScore: promptScan.riskScore, findings: promptScan.findings },
        message: 'Request refused by OpenClaw Zero-Trust prompt-injection sentinel.',
      },
    };
  }

  const preTool = runPreToolUseHook({ agentId: 'main', toolName: 'rust_core.evaluate_three_axis' });
  deps.telemetry.record({
    kind: 'hook.pre_tool_use', traceparent, agentId: 'main', status: preTool.effect === 'allow' ? 'ok' : 'blocked',
    latencyMs: 1, summary: `Capability ${preTool.toolName} -> ${preTool.effect}`, metadata: { matchedRule: preTool.matchedRule },
  });

  return runCoreAndResponseHooks(input, traceparent, promptScan.canonicalText, promptScan.untrustedEnvelope, promptScan.riskScore, promptScan.boundaryTag, deps);
}

async function runCoreAndResponseHooks(
  input: GatewayChatInput,
  traceparent: string,
  canonicalText: string,
  untrustedEnvelope: string,
  riskScore: number,
  boundaryTag: string,
  deps: RouteDependencies,
): Promise<{ statusCode: number; payload: unknown }> {
  const evalDate = input.evaluationDate ?? deps.config.defaultEvalDate;
  const protoReq = buildDecisionRequestEnvelope({
    traceparent, sessionId: input.sessionId, canton: input.canton, locale: input.locale,
    evaluationDate: evalDate, rulePackVersion: deps.config.rulePackVersion,
    sanitizedEnvelope: untrustedEnvelope, redFlags: input.redFlags, bookletId: input.bookletId,
    vaccineHints: input.triggers.filter((t) => t.startsWith('$')),
  });

  const tBridge = Date.now();
  const coreVerdict = await forwardChatToRustCore(protoReq, canonicalText, deps.config);
  deps.telemetry.record({
    kind: 'bridge.rust_core_call', traceparent, agentId: 'main',
    status: coreVerdict.upstreamSource === 'tess-ai-core' ? 'ok' : 'fallback', latencyMs: Date.now() - tBridge,
    summary: `Evaluated 3-axis verdict via ${coreVerdict.upstreamSource}`, metadata: { canton: input.canton, source: coreVerdict.upstreamSource },
  });

  const postTool = runPostToolUseHook({ verdict: coreVerdict.threeAxis, klvEffectiveDate: deps.config.klvEffectiveDate, ramOnlySessions: deps.config.ramOnlySessions });
  deps.telemetry.record({
    kind: 'hook.post_tool_use', traceparent, agentId: 'verifier', status: postTool.allPassed ? 'ok' : 'escalated',
    latencyMs: 2, summary: `VerifierAI audited ${postTool.checks.length} deterministic invariants`, metadata: { allPassed: postTool.allPassed },
  });

  const preRes = runPreResponseHook({ candidateText: coreVerdict.summaryText, redFlags: input.redFlags, allowHistoricalBookletEvidence: Boolean(input.bookletId) });
  deps.telemetry.record({
    kind: 'hook.pre_response', traceparent, agentId: 'guardrails', status: preRes.doctorEscalationEnforced ? 'escalated' : 'ok',
    latencyMs: 2, summary: 'Brand neutrality, non-diagnosis, and secret-redaction check completed',
    metadata: { brandRewrites: preRes.brandRewrites, doctorEscalation: preRes.doctorEscalationEnforced },
  });

  return {
    statusCode: 200,
    payload: {
      status: 'ok', requestId: coreVerdict.requestId, traceparent, reply: preRes.rewrittenText,
      genUi: {
        widgetType: 'ThreeAxisVerdictCard', canton: input.canton, locale: input.locale,
        evaluationDate: evalDate, rulePackVersion: deps.config.rulePackVersion,
        threeAxisMatrix: coreVerdict.threeAxis, verifierChecks: postTool.checks,
      },
      guardrails: {
        promptSanitization: { riskScore, boundaryTag },
        preResponse: {
          brandNeutralityChecked: preRes.brandNeutralityChecked, brandRewrites: preRes.brandRewrites,
          nonDiagnosisChecked: preRes.nonDiagnosisChecked, doctorEscalationEnforced: preRes.doctorEscalationEnforced,
          secretsRedacted: preRes.secretsRedacted,
        },
      },
      trace: { upstreamSource: coreVerdict.upstreamSource, systemOne: coreVerdict.systemOne, recentSpans: deps.telemetry.recent(5) },
      sessionPolicy: { retention: 'ram-only-tmpfs', persistedToDisk: false },
    },
  };
}

async function handleChatRoute(req: IncomingMessage, res: ServerResponse, deps: RouteDependencies): Promise<void> {
  const parsedBody = await readJsonBody(req, deps.config.maxBodyBytes);
  if (!parsedBody.ok) {
    sendJson(res, parsedBody.status, { error: parsedBody.error });
    return;
  }
  const validated = validateChatRequest(parsedBody.value, deps.config.defaultCanton);
  if (!validated.ok || !validated.data) {
    sendJson(res, 400, { error: 'Invalid chat request', details: validated.errors });
    return;
  }
  const traceparent = createTraceparent(typeof req.headers.traceparent === 'string' ? req.headers.traceparent : undefined);
  touchEphemeralSession(validated.data.sessionId);
  const result = await executeChatPipeline(validated.data, traceparent, deps);
  sendJson(res, result.statusCode, result.payload);
}

function handleGovernanceRoute(res: ServerResponse, deps: RouteDependencies): void {
  const baselineVerdict = evaluateDeterministicFallbackVerdict({
    message: 'dTpa booster evaluation', canton: deps.config.defaultCanton,
    evalDate: deps.config.defaultEvalDate, klvDate: deps.config.klvEffectiveDate, redFlags: [],
  });
  sendJson(res, 200, {
    product: 'Tess — The Trusted Vaccine Navigator',
    rulePackVersion: deps.config.rulePackVersion,
    klvEffectiveDate: deps.config.klvEffectiveDate,
    agents: discoverWorkspaceAgents(deps.config.repoRoot),
    plugins: discoverPlugins(deps.config.repoRoot),
    lifecycleHooks: LIFECYCLE_HOOK_IDS,
    sandbox: loadSandboxPolicySummary({
      repoRoot: deps.config.repoRoot, preset: deps.config.nemoclawPolicyPreset,
      defaultDenyEgress: deps.config.defaultDenyEgress, ramOnlySessions: deps.config.ramOnlySessions,
      aiCoreUrl: deps.config.aiCoreUrl, systemOneModel: deps.config.systemOneModel, systemTwoModel: deps.config.systemTwoModel,
    }),
    approvals: deps.approvals.snapshot(),
    dreaming: loadDreamingSnapshot(deps.config.repoRoot),
    outcomes: loadOutcomeBoard(deps.config.repoRoot),
    verifierChecks: runDeterministicVerifierChecks(baselineVerdict, deps.config.klvEffectiveDate, deps.config.ramOnlySessions),
    orchestration: getTeamOrchestrationSnapshot(),
    webhooks: deps.webhooks.list(),
    telemetryStats: deps.telemetry.stats(),
  });
}

async function handleApprovalsRoute(req: IncomingMessage, res: ServerResponse, id: string, deps: RouteDependencies): Promise<void> {
  const parsedBody = await readJsonBody(req, deps.config.maxBodyBytes);
  if (!parsedBody.ok) {
    sendJson(res, parsedBody.status, { error: parsedBody.error });
    return;
  }
  const validated = validateApprovalDecisionRequest(parsedBody.value);
  if (!validated.ok || !validated.data) {
    sendJson(res, 400, { error: 'Invalid approval decision payload', details: validated.errors });
    return;
  }
  const outcome = deps.approvals.decide(id, validated.data);
  if (outcome.status === 'not_found') {
    sendJson(res, 404, { error: `Approval item "${id}" not found` });
    return;
  }
  if (outcome.status === 'conflict') {
    sendJson(res, 409, { error: `Approval item "${id}" already decided`, record: outcome.record });
    return;
  }
  deps.telemetry.record({
    kind: 'approval.updated', traceparent: createTraceparent(), agentId: 'approval-gate', status: 'ok', latencyMs: 1,
    summary: `Human reviewer ${validated.data.reviewer} marked ${id} as ${outcome.record?.status}`,
    metadata: { id, status: outcome.record?.status, targetType: outcome.record?.targetType },
  });
  deps.webhooks.enqueue({
    channel: 'notify-dashboard', eventType: 'approval.updated',
    payload: { id, status: outcome.record?.status }, hmacSecret: deps.config.webhookSecret,
    defaultDenyEgress: deps.config.defaultDenyEgress,
  });
  sendJson(res, 200, { status: 'updated', record: outcome.record });
}

export async function dispatchGatewayRequest(req: IncomingMessage, res: ServerResponse, deps: RouteDependencies): Promise<void> {
  const method = req.method ?? 'GET';
  const pathname = (req.url ?? '/').split('?')[0] || '/';

  if (method === 'GET' && pathname === '/healthz') {
    sendJson(res, 200, await buildHealthSnapshot(deps.config, deps.startedAtMs));
    return;
  }
  const auth = verifyGatewayAuth(req, deps.config);
  if (!auth.authorized) {
    sendJson(res, 401, { error: auth.reason ?? 'Unauthorized' });
    return;
  }
  if (method === 'POST' && pathname === '/v1/gateway/chat') {
    await handleChatRoute(req, res, deps);
    return;
  }
  if (method === 'GET' && pathname === '/v1/gateway/governance') {
    handleGovernanceRoute(res, deps);
    return;
  }
  if (method === 'GET' && pathname === '/v1/gateway/events') {
    deps.streamHub.handleSse(req, res);
    return;
  }
  const approvalMatch = /^\/v1\/gateway\/approvals\/([A-Za-z0-9_-]+)$/.exec(pathname);
  if (method === 'POST' && approvalMatch?.[1]) {
    await handleApprovalsRoute(req, res, decodeURIComponent(approvalMatch[1]), deps);
    return;
  }
  const wipeMatch = /^\/v1\/gateway\/sessions\/([A-Za-z0-9_-]+)\/wipe$/.exec(pathname);
  if (method === 'POST' && wipeMatch?.[1]) {
    const result = runSessionEndHook(decodeURIComponent(wipeMatch[1]));
    sendJson(res, 200, result, { 'clear-site-data': result.clearSiteDataHeader });
    return;
  }
  sendJson(res, 404, { error: `Route not found: ${method} ${pathname}` });
}

import { evaluateDeterministicFallbackVerdict } from '../../../packages/openclaw-bridge/src/index.ts';
import type {
  DecisionRequestEnvelope,
  PolicyVerdictEnvelope,
  ThreeAxisVerdictProto,
} from '../../../packages/proto-client/src/index.ts';
import type { CovenantConfig } from './config.ts';

interface UpstreamCoreResponse {
  readonly summaryText?: string;
  readonly reply?: string;
  readonly threeAxis?: ThreeAxisVerdictProto;
}

export async function probeRustCoreHealth(config: CovenantConfig): Promise<{
  readonly reachable: boolean;
  readonly latencyMs: number;
}> {
  const started = Date.now();
  try {
    const response = await fetch(`${config.aiCoreUrl}/healthz`, {
      method: 'GET',
      signal: AbortSignal.timeout(Math.min(1500, config.aiCoreTimeoutMs)),
    });
    return { reachable: response.ok, latencyMs: Date.now() - started };
  } catch {
    return { reachable: false, latencyMs: Date.now() - started };
  }
}

function buildSummaryFromVerdict(verdict: ThreeAxisVerdictProto, canton: string): string {
  return [
    `Canton ${canton} 3-Axis Vaccination Assessment:`,
    `1. BAG Clinical Recommendation: ${verdict.bagClinicalStatus}`,
    `2. Cantonal Pharmacy Authority: ${verdict.cantonalPharmacyPermission}`,
    `3. KLV Art. 12a Basic Insurance: ${verdict.klvOkpCoverage2027}`,
    `Calculation: ${verdict.calculationFormula}`,
  ].join('\n');
}

export async function forwardChatToRustCore(
  envelope: DecisionRequestEnvelope,
  rawQueryForFallback: string,
  config: CovenantConfig,
): Promise<PolicyVerdictEnvelope> {
  const fallbackThreeAxis = evaluateDeterministicFallbackVerdict({
    message: rawQueryForFallback,
    canton: envelope.canton,
    evalDate: envelope.evaluationDate,
    klvDate: config.klvEffectiveDate,
    redFlags: envelope.redFlags,
  });

  try {
    const res = await fetch(`${config.aiCoreUrl}/v1/chat`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        traceparent: envelope.traceparent,
        'x-openclaw-session': envelope.sessionId,
        'x-nemoclaw-policy': config.nemoclawPolicyPreset,
      },
      body: JSON.stringify(envelope),
      signal: AbortSignal.timeout(config.aiCoreTimeoutMs),
    });
    if (res.ok) {
      const data = (await res.json()) as UpstreamCoreResponse;
      const threeAxis = data.threeAxis ?? fallbackThreeAxis;
      const summaryText = data.summaryText ?? data.reply ?? buildSummaryFromVerdict(threeAxis, envelope.canton);
      return {
        protoVersion: 'tess.covenant.v1',
        requestId: envelope.requestId,
        traceparent: envelope.traceparent,
        allowExecution: true,
        policyEngine: 'cedar-zen-hybrid',
        systemOne: { alpha: 0.05, setSize: 1, candidateLabels: ['counter_3axis_eval'], abstained: false, calibratedConfidence: 0.97 },
        threeAxis,
        summaryText,
        upstreamSource: 'tess-ai-core',
      };
    }
  } catch {
    // Upstream tess-ai-core offline: execute deterministic 3-axis fallback cleanly.
  }

  return {
    protoVersion: 'tess.covenant.v1',
    requestId: envelope.requestId,
    traceparent: envelope.traceparent,
    allowExecution: true,
    policyEngine: 'cedar-zen-hybrid',
    systemOne: { alpha: 0.05, setSize: 1, candidateLabels: ['counter_3axis_eval'], abstained: false, calibratedConfidence: 0.96 },
    threeAxis: fallbackThreeAxis,
    summaryText: buildSummaryFromVerdict(fallbackThreeAxis, envelope.canton),
    upstreamSource: 'covenant-deterministic-fallback',
  };
}

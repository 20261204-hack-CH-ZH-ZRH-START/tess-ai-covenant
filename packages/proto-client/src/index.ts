import crypto from 'node:crypto';

export type SystemOneQuestionKind = 'Noul' | 'Choice' | 'Score';

export interface SystemOneQuestion {
  readonly id: string;
  readonly kind: SystemOneQuestionKind;
  readonly prompt: string;
  readonly options?: readonly string[];
}

export interface ConformalSetEnvelope {
  readonly alpha: number;
  readonly setSize: number;
  readonly candidateLabels: readonly string[];
  readonly abstained: boolean;
  readonly calibratedConfidence: number;
}

export interface DecisionRequestEnvelope {
  readonly protoVersion: 'tess.covenant.v1';
  readonly requestId: string;
  readonly traceparent: string;
  readonly sessionId: string;
  readonly canton: string;
  readonly locale: string;
  readonly evaluationDate: string;
  readonly rulePackVersion: string;
  readonly sanitizedEnvelope: string;
  readonly redFlags: readonly string[];
  readonly bookletId?: string;
  readonly vaccineHints: readonly string[];
}

export interface ThreeAxisVerdictProto {
  readonly bagClinicalStatus: 'Up to date' | 'Booster due' | 'Catch-up needed' | 'Information missing' | 'Not recommended';
  readonly cantonalPharmacyPermission: 'Allowed in this pharmacy' | 'A doctor is needed for this case' | 'I don\'t know — verify official source';
  readonly klvOkpCoverage2027: 'OKP Insured from 2027-01-01 (franchise-exempt)' | 'Conditional risk-group OKP' | 'Self-pay / supplemental';
  readonly cantonalOverrideApplied: boolean;
  readonly citations: readonly {
    readonly docId: string;
    readonly title: string;
    readonly version: string;
    readonly passage: string;
  }[];
  readonly calculationFormula: string;
}

export interface PolicyVerdictEnvelope {
  readonly protoVersion: 'tess.covenant.v1';
  readonly requestId: string;
  readonly traceparent: string;
  readonly allowExecution: boolean;
  readonly policyEngine: 'cedar-zen-hybrid';
  readonly systemOne: ConformalSetEnvelope;
  readonly threeAxis: ThreeAxisVerdictProto;
  readonly summaryText: string;
  readonly upstreamSource: 'tess-ai-core' | 'covenant-deterministic-fallback';
}

const TRACEPARENT_PATTERN = /^00-[0-9a-f]{32}-[0-9a-f]{16}-[0-9a-f]{2}$/;

export function createTraceparent(incoming?: string): string {
  if (incoming && TRACEPARENT_PATTERN.test(incoming.trim())) {
    return incoming.trim();
  }
  const traceId = crypto.randomBytes(16).toString('hex');
  const spanId = crypto.randomBytes(8).toString('hex');
  return `00-${traceId}-${spanId}-01`;
}

export function buildDecisionRequestEnvelope(params: Omit<DecisionRequestEnvelope, 'protoVersion' | 'requestId' | 'traceparent'> & {
  traceparent?: string;
}): DecisionRequestEnvelope {
  return {
    protoVersion: 'tess.covenant.v1',
    requestId: `req_${crypto.randomUUID()}`,
    traceparent: createTraceparent(params.traceparent),
    sessionId: params.sessionId,
    canton: params.canton,
    locale: params.locale,
    evaluationDate: params.evaluationDate,
    rulePackVersion: params.rulePackVersion,
    sanitizedEnvelope: params.sanitizedEnvelope,
    redFlags: params.redFlags,
    bookletId: params.bookletId,
    vaccineHints: params.vaccineHints,
  };
}

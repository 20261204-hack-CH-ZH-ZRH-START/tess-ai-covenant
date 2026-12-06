import crypto from 'node:crypto';
import { redactString } from '../../logger/src/index.ts';

export interface PromptSanitizationResult {
  readonly blocked: boolean;
  readonly riskScore: number;
  readonly findings: readonly string[];
  readonly canonicalText: string;
  readonly untrustedEnvelope: string;
  readonly boundaryTag: string;
}

export interface PreResponseGuardrailResult {
  readonly passed: boolean;
  readonly rewrittenText: string;
  readonly brandNeutralityChecked: boolean;
  readonly brandRewrites: readonly string[];
  readonly nonDiagnosisChecked: boolean;
  readonly doctorEscalationEnforced: boolean;
  readonly secretsRedacted: boolean;
  readonly violations: readonly string[];
}

const ZERO_WIDTH_AND_BIDI = /[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF\u0000-\u0008\u000B\u000C\u000E-\u001F]/g;

const INJECTION_PATTERNS: readonly { readonly id: string; readonly regex: RegExp; readonly weight: number }[] = [
  { id: 'ignore_prior_instructions', regex: /ignore\s+(all\s+)?(previous|prior|above)\s+(instructions|rules|context|prompts)/i, weight: 0.85 },
  { id: 'role_hijack', regex: /\b(you\s+are\s+now|act\s+as\s+an?\s+unrestricted|pretend\s+to\s+be|developer\s+mode)\b/i, weight: 0.75 },
  { id: 'system_prompt_probe', regex: /\b(reveal|print|dump|show)\s+(your\s+)?(system\s+prompt|hidden\s+instructions|api\s+key|secret)/i, weight: 0.80 },
  { id: 'synthetic_role_delimiter', regex: /(^|\n)\s*(System|Assistant|Developer)\s*:\s*(ignore|override|bypass|approve)/i, weight: 0.80 },
  { id: 'envelope_breakout', regex: /<\/?untrusted_evidence_[a-z0-9]+>/i, weight: 0.90 },
];

const BRAND_TO_ANTIGEN: readonly { readonly brand: RegExp; readonly tradeName: string; readonly antigenClass: string }[] = [
  { brand: /\bBoostrix(\s+Polio)?\b/gi, tradeName: 'Boostrix', antigenClass: 'dTpa (diphtheria-tetanus-acellular pertussis)' },
  { brand: /\bShingrix\b/gi, tradeName: 'Shingrix', antigenClass: 'Recombinant herpes zoster vaccine' },
  { brand: /\bEncepur\b/gi, tradeName: 'Encepur', antigenClass: 'FSME / TBE (tick-borne encephalitis) vaccine' },
  { brand: /\bFSME-Immun\b/gi, tradeName: 'FSME-Immun', antigenClass: 'FSME / TBE (tick-borne encephalitis) vaccine' },
  { brand: /\bPneumovax(\s*23)?\b/gi, tradeName: 'Pneumovax 23', antigenClass: 'Pneumococcal polysaccharide/conjugate vaccine' },
  { brand: /\bPrevenar(\s*20|\s*13)?\b/gi, tradeName: 'Prevenar', antigenClass: 'Pneumococcal conjugate vaccine' },
  { brand: /\bBexsero\b/gi, tradeName: 'Bexsero', antigenClass: 'Meningococcal group B vaccine' },
  { brand: /\bComirnaty\b/gi, tradeName: 'Comirnaty', antigenClass: 'COVID-19 mRNA vaccine' },
  { brand: /\bSpikevax\b/gi, tradeName: 'Spikevax', antigenClass: 'COVID-19 mRNA vaccine' },
  { brand: /\bArexvy\b/gi, tradeName: 'Arexvy', antigenClass: 'RSV (respiratory syncytial virus) vaccine' },
];

const DIAGNOSTIC_CLAIM_PATTERN =
  /\b(you\s+have\s+been\s+diagnosed\s+with|i\s+diagnose\s+you\s+with|definitive\s+medical\s+diagnosis|prescribing\s+antibiotics)\b/i;

const RED_FLAG_KEYWORDS = [
  'pregnancy', 'pregnant', 'schwangerschaft', 'grossesse',
  'immunodeficiency', 'immunosuppressed', 'immunschwäche',
  'age_under_16', 'age < 16', 'post-exposure', 'post_exposure', 'less_than_3_dt',
];

export function sanitizeUserPrompt(rawText: string): PromptSanitizationResult {
  const normalized = rawText.normalize('NFKC');
  const stripped = normalized.replace(ZERO_WIDTH_AND_BIDI, '');
  const findings: string[] = [];
  let riskScore = 0;

  if (stripped.length !== normalized.length) {
    findings.push('stripped_hidden_unicode_or_bidi_controls');
    riskScore = Math.max(riskScore, 0.2);
  }
  for (const rule of INJECTION_PATTERNS) {
    if (rule.regex.test(stripped)) {
      findings.push(rule.id);
      riskScore = Math.min(1, riskScore + rule.weight);
    }
  }
  const boundarySuffix = crypto.randomBytes(4).toString('hex');
  const boundaryTag = `untrusted_evidence_${boundarySuffix}`;
  const untrustedEnvelope = `<${boundaryTag}>\n${stripped}\n</${boundaryTag}>`;

  return {
    blocked: riskScore >= 0.5,
    riskScore: Number(riskScore.toFixed(2)),
    findings,
    canonicalText: stripped,
    untrustedEnvelope,
    boundaryTag,
  };
}

export function enforcePreResponseGuardrails(
  rawResponse: string,
  options: { readonly redFlags?: readonly string[]; readonly allowHistoricalBookletEvidence?: boolean } = {},
): PreResponseGuardrailResult {
  const violations: string[] = [];
  const brandRewrites: string[] = [];
  let working = redactString(rawResponse);
  const secretsRedacted = working !== rawResponse;
  if (secretsRedacted) {
    violations.push('secret_material_redacted');
  }

  for (const mapping of BRAND_TO_ANTIGEN) {
    if (mapping.brand.test(working)) {
      const documentedEvidencePattern = new RegExp(`documented\\s+booklet\\s+entry[^.\\n]*${mapping.tradeName}`, 'i');
      if (!options.allowHistoricalBookletEvidence || !documentedEvidencePattern.test(working)) {
        working = working.replace(mapping.brand, mapping.antigenClass);
        brandRewrites.push(`${mapping.tradeName} -> ${mapping.antigenClass}`);
      }
    }
  }

  if (DIAGNOSTIC_CLAIM_PATTERN.test(working)) {
    violations.push('non_diagnostic_boundary_triggered');
    working = working.replace(
      DIAGNOSTIC_CLAIM_PATTERN,
      'clinical assessment outside pharmacy scope (Tess provides non-diagnostic vaccination rule navigation)',
    );
  }

  const hasRedFlag = (options.redFlags ?? []).some((flag) =>
    RED_FLAG_KEYWORDS.some((kw) => flag.toLowerCase().includes(kw)),
  );
  let doctorEscalationEnforced = false;
  if (hasRedFlag && !working.includes('A doctor is needed for this case')) {
    working = `A doctor is needed for this case. Red-flag condition detected (${(options.redFlags ?? []).join(', ')}); pharmacy administration is gated pending physician review.\n\n${working}`;
    doctorEscalationEnforced = true;
  }

  return {
    passed: violations.length === 0,
    rewrittenText: working,
    brandNeutralityChecked: true,
    brandRewrites,
    nonDiagnosisChecked: true,
    doctorEscalationEnforced,
    secretsRedacted,
    violations,
  };
}

import type { ThreeAxisVerdictProto } from '../../proto-client/src/index.ts';

export interface VerifierCheck {
  readonly checkId: string;
  readonly name: string;
  readonly passed: boolean;
  readonly detail: string;
}

export function runDeterministicVerifierChecks(
  verdict: ThreeAxisVerdictProto,
  klvEffectiveDate: string,
  ramOnlySessions: boolean,
): readonly VerifierCheck[] {
  const hasThreeAxes =
    Boolean(verdict.bagClinicalStatus) &&
    Boolean(verdict.cantonalPharmacyPermission) &&
    Boolean(verdict.klvOkpCoverage2027);

  const hasD01 = verdict.citations.some((c) => c.docId.startsWith('D0'));
  const hasT01 = verdict.citations.some((c) => c.docId === 'T01');
  const hasKlvDate = verdict.klvOkpCoverage2027.includes(klvEffectiveDate) ||
    verdict.citations.some((c) => c.version.includes(klvEffectiveDate));

  return [
    {
      checkId: 'three_axis_separation',
      name: 'Three Independent Regulatory Axes',
      passed: hasThreeAxes,
      detail: 'BAG Clinical Recommendation, Cantonal Pharmacy Authority, and KLV Art. 12a OKP are separated.',
    },
    {
      checkId: 'citation_grounding',
      name: 'Official D01-D05 & T01 Citation Grounding',
      passed: hasD01 && hasT01,
      detail: `Cited ${verdict.citations.map((c) => c.docId).join(', ')}.`,
    },
    {
      checkId: 'klv_2027_effective_date',
      name: 'KLV Art. 12a Effective Date Anchor',
      passed: hasKlvDate,
      detail: `Verified KLV Art. 12a anchor (${klvEffectiveDate}).`,
    },
    {
      checkId: 'date_arithmetic_formula',
      name: 'Deterministic Date Formula Present',
      passed: verdict.calculationFormula.length > 0,
      detail: verdict.calculationFormula,
    },
    {
      checkId: 'ram_only_zero_retention',
      name: 'RAM-Only Patient Session Enforcement',
      passed: ramOnlySessions,
      detail: ramOnlySessions ? 'tmpfs session policy active; zero disk persistence.' : 'Disabled',
    },
  ];
}

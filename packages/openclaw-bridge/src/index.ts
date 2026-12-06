import fs from 'node:fs';
import path from 'node:path';
import type { ThreeAxisVerdictProto } from '../../proto-client/src/index.ts';

export interface AgentDescriptor {
  readonly id: string;
  readonly fileName: string;
  readonly roleTitle: string;
  readonly cognitiveTier: 'System-One Kev' | 'Deterministic Zen/T01' | 'System-Two Apertus';
  readonly status: 'ready' | 'active' | 'standby';
}

export interface PluginDescriptor {
  readonly id: string;
  readonly version: string;
  readonly category: string;
  readonly enabled: boolean;
}

const CANTON_OVERRIDES_DUAL_CITATION = new Set(['AG', 'BE', 'FR', 'GE', 'NE', 'SO', 'TI', 'VD']);

export function discoverWorkspaceAgents(repoRoot: string): readonly AgentDescriptor[] {
  const agentsDir = path.join(repoRoot, 'workspace', 'agents');
  if (!fs.existsSync(agentsDir)) {
    return [];
  }
  const files = fs.readdirSync(agentsDir).filter((f) => f.endsWith('.md')).sort();
  return files.map((fileName) => {
    const id = fileName.replace(/\.md$/, '');
    const content = fs.readFileSync(path.join(agentsDir, fileName), 'utf8');
    const firstHeading = content.split(/\r?\n/).find((line) => line.startsWith('# '));
    const roleTitle = firstHeading ? firstHeading.replace(/^#\s+/, '').trim() : id;
    const cognitiveTier: AgentDescriptor['cognitiveTier'] =
      id === 'verifier' || id === 'guardrails' || id === 'security'
        ? 'Deterministic Zen/T01'
        : id === 'main' || id === 'manager' || id === 'ops'
          ? 'System-One Kev'
          : 'System-Two Apertus';
    return {
      id,
      fileName,
      roleTitle,
      cognitiveTier,
      status: id === 'main' || id === 'guardrails' || id === 'verifier' ? 'active' : 'ready',
    };
  });
}

export function discoverPlugins(repoRoot: string): readonly PluginDescriptor[] {
  const pluginsDir = path.join(repoRoot, 'plugins');
  if (!fs.existsSync(pluginsDir)) {
    return [];
  }
  const entries = fs.readdirSync(pluginsDir, { withFileTypes: true }).filter((d) => d.isDirectory());
  return entries
    .map((dir) => {
      const manifestPath = path.join(pluginsDir, dir.name, 'plugin.json');
      if (!fs.existsSync(manifestPath)) {
        return { id: dir.name, version: '1.0.0', category: 'governance', enabled: true };
      }
      const parsed = JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as Partial<PluginDescriptor>;
      return {
        id: parsed.id ?? dir.name,
        version: parsed.version ?? '1.0.0',
        category: parsed.category ?? 'governance',
        enabled: parsed.enabled ?? true,
      };
    })
    .sort((a, b) => a.id.localeCompare(b.id));
}

export function evaluateDeterministicFallbackVerdict(params: {
  readonly message: string;
  readonly canton: string;
  readonly evalDate: string;
  readonly klvDate: string;
  readonly redFlags: readonly string[];
}): ThreeAxisVerdictProto {
  const lower = params.message.toLowerCase();
  const hasRedFlag = params.redFlags.length > 0 || /pregnan|schwanger|grossesse|immunodef|under 16|< 16/.test(lower);
  const isOverrideCanton = CANTON_OVERRIDES_DUAL_CITATION.has(params.canton);
  const mentionsZoster = /zoster|shingles|gürtelrose|zona/.test(lower);
  const mentionsDtpa = /dtpa|tetanus|pertussis|diphther/.test(lower);
  const mentionsUnknown = /unknown|unbekannt|missing|unreadable/.test(lower);

  const bagClinicalStatus: ThreeAxisVerdictProto['bagClinicalStatus'] = mentionsUnknown
    ? 'Information missing'
    : mentionsZoster || mentionsDtpa
      ? 'Booster due'
      : 'Up to date';

  const cantonalPharmacyPermission: ThreeAxisVerdictProto['cantonalPharmacyPermission'] = hasRedFlag
    ? 'A doctor is needed for this case'
    : mentionsUnknown
      ? 'I don\'t know — verify official source'
      : 'Allowed in this pharmacy';

  const citations = [
    {
      docId: 'D01',
      title: 'BAG / EKIF Schweizerischer Impfplan',
      version: '2026-12-02',
      passage: mentionsZoster
        ? 'Recombinant herpes zoster vaccination recommended for adults >= 65y and defined risk groups >= 50y (2 doses, 2-6m interval).'
        : 'Adult dTpa/dT booster interval: every 20 years from age 25 to 64, then every 10 years from age 65.',
    },
    {
      docId: 'T01',
      title: `Cantonal Pharmacy Vaccination Matrix (${params.canton})`,
      version: '2026-12-02',
      passage: isOverrideCanton
        ? `Canton ${params.canton}: Statutory cantonal health law overrides pharmaSuisse baseline table; both cantonal statute and T01 row cited.`
        : `Canton ${params.canton}: Authorized for healthy adults >= 16y without red flags under T01 row.`,
    },
    {
      docId: 'D04',
      title: 'KLV Art. 12a Basic Insurance (OKP) Vaccination Coverage',
      version: `Effective ${params.klvDate}`,
      passage: `From ${params.klvDate}, BAG-recommended vaccinations under KLV Art. 12a are OKP-covered (franchise-exempt when physician-prescribed or per 2027 pharmacy tariff rules).`,
    },
  ];

  return {
    bagClinicalStatus,
    cantonalPharmacyPermission,
    klvOkpCoverage2027: 'OKP Insured from 2027-01-01 (franchise-exempt)',
    cantonalOverrideApplied: isOverrideCanton,
    citations,
    calculationFormula: `EvalDate(${params.evalDate}) vs. BAG D01 interval schedule -> ${bagClinicalStatus}`,
  };
}

import {
  AgentPanel,
  ApprovalPrompt,
  CronJobsPanel,
  DreamingPanel,
  FilesystemPolicyPanel,
  InferenceRoutePanel,
  MemoryRefinementPanel,
  MemoryViewer,
  NetworkPolicyPanel,
  OutcomeEvidence,
  OutcomesBoard,
  ParallelAgentsPanel,
  RuntimeHealthPanel,
  SandboxPanel,
  SkillRefinementPanel,
  TeamOrchestrationPanel,
  ThinkingPanel,
  ToolTimeline,
  TraceViewer,
  VerificationPanel,
  WebhookApprovalPrompt,
  WebhookAuditLog,
  WebhookOutboxPanel,
} from '../components/index.ts';
import type {
  DashboardAgentItem,
  DashboardApprovalItem,
  DashboardOutcomeItem,
  DashboardSandboxSummary,
  DashboardTraceSpan,
  DashboardVerifierCheck,
} from '../lib/types.ts';
import styles from '../styles/DashboardPanelsStyles.module.css';

export interface GovernanceCockpitPageProps {
  readonly theme?: 'dark' | 'light';
  readonly onToggleTheme?: () => void;
  readonly onDecideApproval?: (id: string, decision: 'approve' | 'reject') => void;
}

const DEFAULT_SANDBOX: DashboardSandboxSummary = {
  runtimeEngine: 'nvidia-openshell-nemoclaw',
  preset: 'swiss-pharmacy-strict',
  nonRootUid: 65534,
  defaultDenyEgress: true,
  ramOnlyPatientSessions: true,
  allowedInternalPeers: ['tess-ai-core:8081', 'local-onnx-kev-4b', 'apertus-swiss-node:8443'],
  blockedExternalEgress: ['0.0.0.0/0:443', '0.0.0.0/0:80', 'public-llm-telemetry'],
  filesystemRules: [
    { mountPath: '/app', mode: 'ro,nosuid,nodev', purpose: 'Immutable OpenClaw gateway & policies' },
    { mountPath: '/run/tess-sessions', mode: 'tmpfs,rw,noexec,size=64m', purpose: 'Ephemeral RAM session scratch' },
  ],
  inferenceRoutes: [
    { tier: 'System-1', model: 'kev-4b-calibrated-int4', locality: 'in-process', fallback: 'apertus-8b-instruct' },
    { tier: 'System-2', model: 'apertus-70b-instruct-swiss', locality: 'sovereign-vpc', fallback: 'rust-deterministic' },
  ],
};

const DEFAULT_AGENTS: readonly DashboardAgentItem[] = [
  { id: 'main', roleTitle: 'Tess Counter Orchestrator', cognitiveTier: 'System-1', status: 'active' },
  { id: 'verifier', roleTitle: 'VerifierAI Safety & Brand-Neutrality Gate', cognitiveTier: 'Deterministic', status: 'active' },
  { id: 'security', roleTitle: 'Zero-Trust Prompt-Injection Sentinel', cognitiveTier: 'Deterministic', status: 'active' },
  { id: 'researcher', roleTitle: 'BAG EKIF & KLV Art. 12a Evidence Curator', cognitiveTier: 'System-2', status: 'ready' },
];

const DEFAULT_SPANS: readonly DashboardTraceSpan[] = [
  { id: 'sp-1', timestamp: '2026-12-06T05:20:00Z', kind: 'hook:user-prompt-submit', agentId: 'security', status: 'ok', latencyMs: 1, summary: 'NFKC + injection screen passed' },
  { id: 'sp-2', timestamp: '2026-12-06T05:20:01Z', kind: 'tool:solve_3_axis_vaccine_matrix', agentId: 'main', status: 'ok', latencyMs: 7, summary: 'Evaluated ZH / dTpa-IPV 3-axis deterministic matrix' },
  { id: 'sp-3', timestamp: '2026-12-06T05:20:02Z', kind: 'hook:pre-response', agentId: 'verifier', status: 'ok', latencyMs: 1, summary: 'Verified zero unprompted trade names and dual citations' },
];

const DEFAULT_APPROVALS: readonly DashboardApprovalItem[] = [
  { id: 'APR-2026-001', status: 'pending', targetType: 'booklet_override', title: 'Ambiguous handwritten Td 1998 relay confirmation', requestedBy: 'pharmacist-counter-zh' },
];

const DEFAULT_CHECKS: readonly DashboardVerifierCheck[] = [
  { checkId: 'CHK-BRAND', name: 'Brand Neutrality', passed: true, detail: 'Antigen-class terminology enforced' },
  { checkId: 'CHK-DIAG', name: 'Non-Diagnostic Boundary', passed: true, detail: 'No autonomous clinical diagnosis' },
  { checkId: 'CHK-CITE', name: 'Citation Anchor', passed: true, detail: 'Every status pill linked to BAG/T01/KLV' },
  { checkId: 'CHK-T01', name: 'Cantonal Override Dual Citation', passed: true, detail: '8 override cantons dual-cited' },
];

const DEFAULT_OUTCOMES: readonly DashboardOutcomeItem[] = [
  { id: 'OUT-SLA-30S', state: 'active', title: 'Counter Consultation Turn < 30s', currentValue: '11.8s median' },
  { id: 'OUT-KLV-2027', state: 'completed', title: 'KLV Art. 12a 2027-01-01 Cost-Parity Verification', currentValue: '208/208 rows verified' },
];

export function GovernanceCockpitPage(props: GovernanceCockpitPageProps): JSX.Element {
  return (
    <main className={styles.cockpitShell} aria-label="Tess OpenClaw and NemoClaw Governance Cockpit">
      <header className={styles.topBar}>
        <div>
          <h1>Tess OpenClaw &amp; NemoClaw Governance Cockpit</h1>
          <p className={styles.subtleCaption}>
            Sandboxed Swiss Pharmacy Counter Governance · Zero-PII RAM Sessions · 2026-12-02 Rule Pack
          </p>
        </div>
        <button type="button" className={styles.ghostButton} onClick={props.onToggleTheme}>
          {`Theme: ${props.theme ?? 'dark'}`}
        </button>
      </header>

      <section className={styles.bentoGrid} aria-label="Governance telemetry and policy panels">
        <RuntimeHealthPanel gatewayStatus="ok" rustCoreReachable={true} activeRamSessions={1} sseSubscribers={2} />
        <SandboxPanel sandbox={DEFAULT_SANDBOX} />
        <VerificationPanel passed={true} checks={DEFAULT_CHECKS} />
        <ApprovalPrompt pendingItems={DEFAULT_APPROVALS} onDecide={props.onDecideApproval} />
        <AgentPanel agents={DEFAULT_AGENTS} />
        <ThinkingPanel systemOneModel="kev-4b-calibrated-int4" systemTwoModel="apertus-70b-instruct-swiss" conformalAlpha={0.05} abstained={false} />
        <ParallelAgentsPanel
          maxParallelBranches={4}
          activeBranches={[
            { branchId: 'b-clin', agentId: 'main', axis: 'Clinical (BAG EKIF)', latencyMs: 3 },
            { branchId: 'b-cant', agentId: 'researcher', axis: 'Cantonal Scope (T01)', latencyMs: 2 },
            { branchId: 'b-klv', agentId: 'verifier', axis: 'Reimbursement (KLV Art. 12a)', latencyMs: 2 },
          ]}
        />
        <ToolTimeline events={DEFAULT_SPANS} />
        <TraceViewer traceparent="00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01" spans={DEFAULT_SPANS} />
        <NetworkPolicyPanel
          defaultDenyEgress={DEFAULT_SANDBOX.defaultDenyEgress}
          allowedInternalPeers={DEFAULT_SANDBOX.allowedInternalPeers}
          blockedExternalEgress={DEFAULT_SANDBOX.blockedExternalEgress}
        />
        <FilesystemPolicyPanel rules={DEFAULT_SANDBOX.filesystemRules} />
        <InferenceRoutePanel routes={DEFAULT_SANDBOX.inferenceRoutes} />
        <OutcomesBoard medianCounterTurnSeconds={11.8} items={DEFAULT_OUTCOMES} />
        <OutcomeEvidence packVersion="2026-12-02" cantonsEvaluated={26} totalRows={208} overrideCantons={['BE', 'FR', 'GR', 'JU', 'NE', 'SG', 'TI', 'VD']} />
        <TeamOrchestrationPanel
          teams={[
            { id: 'engineering.team', leadAgent: 'manager', members: ['coder', 'reviewer', 'tester', 'refactorer'] },
            { id: 'security.team', leadAgent: 'security', members: ['verifier', 'ops'] },
          ]}
        />
        <MemoryViewer
          entries={[
            { id: 'ADR-001', category: 'decision', summary: 'Zero-LLM deterministic 3-axis Swiss vaccine solver' },
            { id: 'ADR-002', category: 'privacy', summary: 'RAM-only patient consultation state under Swiss FADP Art. 5c' },
          ]}
        />
        <CronJobsPanel
          jobs={[
            { id: 'ram-ttl-sweep', schedule: '*/60s', lastStatus: 'ok' },
            { id: 'rule-pack-sha256', schedule: '0 */6 * * *', lastStatus: 'verified' },
          ]}
        />
        <DreamingPanel proposalsCount={1} acceptedCount={1} rejectedCount={1} />
        <MemoryRefinementPanel refinements={[{ id: 'MEM-REF-01', title: 'Consolidate 8 T01 cantonal override citations', status: 'verified' }]} />
        <SkillRefinementPanel
          skills={[
            { id: 'swiss-cantonal-compliance', domain: 'T01 / KLV Art. 12a', status: 'approved' },
            { id: 'booklet-relay-verification', domain: 'Booklet OCR Audit', status: 'approved' },
          ]}
        />
        <WebhookOutboxPanel items={[{ id: 'WH-01', channel: 'notify-dashboard', target: 'loopback://sse-bus', status: 'dispatched' }]} />
        <WebhookApprovalPrompt pendingWebhooks={[{ id: 'WH-HOLD-01', destination: 'internal://ops-audit-sink', payloadDigest: 'sha256:9f86d081884c' }]} />
        <WebhookAuditLog entries={[{ id: 'WHA-01', timestamp: '2026-12-06T05:20:03Z', channel: 'notify-dashboard', piiScrubbed: true }]} />
      </section>
    </main>
  );
}

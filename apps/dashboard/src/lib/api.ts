import { getDashboardPublicConfig } from './config.ts';

export async function fetchGovernanceSnapshot(): Promise<Record<string, unknown>> {
  const { gatewayBaseUrl } = getDashboardPublicConfig();
  const response = await fetch(`${gatewayBaseUrl}/v1/gateway/governance`, {
    method: 'GET',
    headers: { accept: 'application/json' },
    cache: 'no-store',
  });
  if (!response.ok) {
    throw new Error(`Governance endpoint returned HTTP ${response.status}`);
  }
  return (await response.json()) as Record<string, unknown>;
}

export async function submitHumanApproval(
  approvalId: string,
  decision: 'approve' | 'reject',
  reviewer: string,
  rationale: string,
): Promise<Record<string, unknown>> {
  const { gatewayBaseUrl } = getDashboardPublicConfig();
  const response = await fetch(`${gatewayBaseUrl}/v1/gateway/approvals/${encodeURIComponent(approvalId)}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ decision, reviewer, rationale }),
    cache: 'no-store',
  });
  if (!response.ok) {
    throw new Error(`Approval submission failed with HTTP ${response.status}`);
  }
  return (await response.json()) as Record<string, unknown>;
}

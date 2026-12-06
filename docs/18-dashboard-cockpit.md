# 18 — Dashboard Governance Cockpit (`apps/dashboard`)

`apps/dashboard` implements the **Zeno Bioluminescent Governance Cockpit** with 23 typed React panels under `apps/dashboard/src/components/`.

## Design System & Styling

- **Dark / Light Theme Variables**: Deep obsidian canvas (`#050808`), bioluminescent mint primary accent (`#5CE5C5`), and light clinical pharmacy mode (`#F6F9F8`) switched via `data-theme="dark" | "light"` in `globals.css`.
- **100% `rem` Fluid Layout**: All typography, spacing, border radii, and mobile-first `@media (min-width: 48rem)` / `80rem` bento breakpoints use `rem` units via CSS Modules (`DashboardPanelsStyles.module.css` and `BentoCardStyles.module.css`) with zero inline styles.
- **PWA Ready**: Includes `public/manifest.json`, `public/sw.js` (network-only bypass for `/v1/gateway/*` so consultation data is never cached), and mobile web-app meta tags in `src/app/layout.tsx`.

## Included 23 Panels

`AgentPanel`, `ThinkingPanel`, `ToolTimeline`, `ApprovalPrompt`, `TraceViewer`, `MemoryViewer`, `CronJobsPanel`, `DreamingPanel`, `MemoryRefinementPanel`, `SkillRefinementPanel`, `OutcomesBoard`, `OutcomeEvidence`, `VerificationPanel`, `TeamOrchestrationPanel`, `ParallelAgentsPanel`, `WebhookOutboxPanel`, `WebhookApprovalPrompt`, `WebhookAuditLog`, `SandboxPanel`, `NetworkPolicyPanel`, `FilesystemPolicyPanel`, `InferenceRoutePanel`, `RuntimeHealthPanel`.

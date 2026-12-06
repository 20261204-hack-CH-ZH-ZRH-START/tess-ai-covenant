# TOOLS — Authorized OpenClaw Capability Registry

All tool calls pass `hooks/pre-tool-use` (`Forbid-Wins` capability check) and `hooks/post-tool-use` (provenance & schema audit).

## Allowed Deterministic Counter Tools
- `rust_core.evaluate_three_axis`: Evaluates BAG recommendation, 26-canton `T01` authority, and KLV Art. 12a (`2027-01-01`) coverage.
- `rust_core.lookup_canton_t01`: Queries the 208 canton-vaccine rows, flagging the 8 statutory cantonal overrides (`AG`, `BE`, `FR`, `GE`, `NE`, `SO`, `TI`, `VD`) with dual citations.
- `rust_core.compute_dose_interval`: Deterministic calendar arithmetic (`Last dose + rule interval = next due date vs. 2026-12-05`).
- `rust_core.retrieve_citation_d01_d05`: Retrieves verbatim passages from frozen `D01`–`D05`.
- `booklet.propose_relay_diff`: Highlights cross-spread duplicate doses (`+-1 d`) or ambiguous handwritten years for pharmacist review.
- `patient.render_neutral_handout`: Builds Part A plain-language handout in `DE`/`FR`/`IT`/`EN`/`ES`.
- `session.wipe_ram`: Immediately purges ephemeral `tmpfs` encounter state.

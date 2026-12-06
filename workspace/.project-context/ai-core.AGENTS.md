# Context: tess-ai-core (Rust Execution & Rule Engine)

`tess-ai-core` is the deterministic Rust execution plane implementing the 3-axis Swiss vaccination solver (`D01`–`D05`, `T01` 208 canton-vaccine rows, `KLV Art. 12a 2027-01-01`) and capability-gated tool execution. `tess-ai-covenant` communicates with `tess-ai-core` over `TESS_AI_CORE_URL` with W3C `traceparent` headers.

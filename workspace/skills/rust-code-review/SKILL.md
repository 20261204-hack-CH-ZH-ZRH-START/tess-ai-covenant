---
name: rust-code-review
description: Audit Rust tess-ai-core modules for deterministic rule evaluation, typed thiserror boundaries, and zero panics.
---

# Rust Code Review Skill

1. Verify Clean Architecture layering (`api` -> `application` -> `domain` <- `infrastructure`).
2. Confirm zero `unwrap()`/`expect()` on untrusted inputs and zero hardcoded URLs outside `config.rs`.
3. Ensure date arithmetic uses deterministic calendar intervals matching frozen `D01` rules.

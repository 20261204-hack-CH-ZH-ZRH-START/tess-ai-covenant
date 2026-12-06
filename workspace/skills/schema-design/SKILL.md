---
name: schema-design
description: Author fail-closed JSON Schema Draft 2020-12 validators rejecting unknown fields at trust boundaries.
---

# Schema Design Skill

1. Reject unknown keys (`additionalProperties: false`) at every HTTP and WebSocket boundary.
2. Enforce explicit length caps, 26 Swiss canton code enumerations, and `https:` URL scheme checks.

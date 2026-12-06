# Session Telemetry Policy (Zero Patient Retention)

This directory intentionally stores **zero** patient encounter transcripts, booklet crops, dates of birth, or session identifiers.
Active pharmacy sessions exist exclusively in RAM (`tmpfs` `/app/workspace/sessions`) and are cryptographically wiped upon `/wipe`, pharmacist session reset, or TTL expiration.

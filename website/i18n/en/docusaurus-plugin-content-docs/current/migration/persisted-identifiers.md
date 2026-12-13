# Persisted and Cross-Process Identifier Migration

Renaming packages and public APIs does not rename databases, backups, or desktop protocols on disk. The `rxdb → rx` migration must be handled per medium; do not run a global string replacement.

## Current policy

- The migration uses `v0.0.28` as its legacy-database baseline.
- A new client probes legacy objects and migrates them atomically; it writes the new system-schema watermark last.
- Legacy archives accept both `rxdb-backup` / `rx-backup` and both `rxdb` / `rx` manifest keys. New archives write only `rx`.
- Values that participate in change encoding, hashing, or the old/new client bootstrap channel remain frozen until a protocol migration exists.
- An old client must receive an explicit unsupported-system-version error; it must never create a second empty system-table set.

See the repository’s [persisted and cross-process identifier migration plan](../../requirements/2026-12-13-rx-persisted-identifier-migration-plan.md) for the inventory and rollout order. Run `pnpm audit:persisted-identifiers` during development.

## Upgrade order

1. Back up the legacy database and legacy archives.
2. Upgrade server SQL and desktop hosts before upgrading clients that share the database.
3. Let one new client perform the local migration; failures must leave the legacy state intact and retryable.
4. End the legacy compatibility window only after every client has been upgraded.

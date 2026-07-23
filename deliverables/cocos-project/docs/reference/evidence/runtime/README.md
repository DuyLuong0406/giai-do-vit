# Runtime evidence

Canonical Stage 0 browser-capture evidence for the immutable declared playable build.

- `source-capture-manifest.json` and `source-artifact-inventory.json` are read-only copies of the capture export metadata.
- `capture-manifest.json` is the project-owned normalization. It records provenance, integrity, omissions and closure status without strengthening the source claims.
- `REF-RT-001` through `REF-RT-012` contain canonical nested artifacts and a project-owned `capture.json` interpretation.
- The two duplicate JPEGs exported at the staging root were intentionally omitted. Their hashes are identical to the corresponding canonical files under `REF-RT-001`.

The source package under `inputs/game-reference` was not edited. The browser capture did not inspect or mutate `localStorage`. Chrome version, user agent, locale, exact capture start/end timestamps and formal tolerances were not exposed by the capture control surface, so they remain unavailable rather than inferred.

See [RUNTIME-EVIDENCE.md](../../product/RUNTIME-EVIDENCE.md) for the checkpoint ledger and claim limits.

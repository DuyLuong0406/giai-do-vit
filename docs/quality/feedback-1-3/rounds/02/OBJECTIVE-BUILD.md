# Feedback 1.3 Runtime2 Objective Build

- Status: `PASS`
- Source commit: `2e1dba96a762b789b444d764317b066f32a6ebcc`
- Isolated build-input digest: `ff59e1c8faa7adfe70aca07031261c1c08b8c7778ce6ccbc664cf765e3c6f303`
- Isolated input inventory: 716 files, 4,266,964 bytes
- Cocos Creator: `3.8.8`
- Platform: `web-mobile`
- Release mode: `debug=false`
- Start scene: `db://assets/app/gearbox/lab/GearboxLab.scene`
- Start-scene UUID override: `6b8aa9a4-8892-4c8d-9f4e-e57e43c2b735`
- Durable artifact: `build/web-mobile-feedback13-runtime2`
- Artifact digest: `ee96f78878fea86e11c83aa8ded0f28497c725c7debcdf703136e09c13efdcb1`
- Artifact inventory: 232 files, 9,774,373 bytes
- Included scenes: `BaseLayerLab.scene`, `GearboxLab.scene`
- Required entry files: present
- Build completion markers: 1
- Fatal build findings: 0

The runtime2 artifact was written to a new target and did not replace
`build/web-mobile-feedback13-final`. The Cocos CLI returned exit code 36, which
is accepted only because the complete artifact exists, the exact finish marker
is present, and the fatal scan is empty. The built settings confirm
`debug=false` and the Gearbox start scene.

Isolated build logs:

- `C:\Users\CPU13197\AppData\Local\Temp\giai-do-vit-f13-runtime2-20260724-155126\cocos-feedback13-runtime2.stdout.log`
- `C:\Users\CPU13197\AppData\Local\Temp\giai-do-vit-f13-runtime2-20260724-155126\cocos-feedback13-runtime2.stderr.log`

Browser runtime smoke is tracked separately. Logic-only QC does not capture
screenshot evidence and this build result does not claim visual approval.

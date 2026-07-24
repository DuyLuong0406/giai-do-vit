# Feedback 1.3 Objective Build

- Status: `PASS`
- Source commit: `2e1dba96a762b789b444d764317b066f32a6ebcc`
- Isolated build-input digest: `9e312c77a41ed97ab4d67ea31f49be4d10e54f9875418f97c7c32c5bac7e04de`
- Isolated input inventory: 716 files, 4,265,889 bytes
- Cocos Creator: `3.8.8`
- Platform: `web-mobile`
- Release mode: `debug=false`
- Start scene: `db://assets/app/gearbox/lab/GearboxLab.scene`
- Start-scene UUID override: `6b8aa9a4-8892-4c8d-9f4e-e57e43c2b735`
- Durable artifact: `build/web-mobile-feedback13-final`
- Artifact digest: `b425c052c1432aa3d32013281ed6af50e610dca585d806ec14e64defee0fbd94`
- Artifact inventory: 232 files, 9,774,213 bytes
- Included scenes: `BaseLayerLab.scene`, `GearboxLab.scene`
- Required entry files: present
- Build completion markers: 1
- Fatal build findings: 0

The Cocos CLI returned exit code 36, which is accepted only because the web
artifact is complete, the exact finish marker is present, and the fatal scan is
empty. The remaining stderr entries are isolated Electron cache warnings and
CLI option-normalization warnings; the built settings confirm `debug=false`.

Build logs remain in the isolated workspace:

- `C:\Users\CPU13197\AppData\Local\Temp\giai-do-vit-f13-20260724-151604\cocos-feedback13.stdout.log`
- `C:\Users\CPU13197\AppData\Local\Temp\giai-do-vit-f13-20260724-151604\cocos-feedback13.stderr.log`

Browser smoke is tracked separately. Logic-only QC does not capture screenshot
evidence and this build result does not claim visual approval.

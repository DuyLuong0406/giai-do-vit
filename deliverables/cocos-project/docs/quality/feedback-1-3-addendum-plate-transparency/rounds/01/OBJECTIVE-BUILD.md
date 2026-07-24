# Plate transparency round 01 objective build

| Field | Value |
| --- | --- |
| Status | **PASS** |
| Source HEAD | `2e1dba96a762b789b444d764317b066f32a6ebcc` |
| Cocos Creator | `3.8.8` |
| Platform | `web-mobile` |
| Release mode | `debug=false` |
| Start scene | `db://assets/app/gearbox/lab/GearboxLab.scene` |
| Artifact files | 232 |
| Artifact bytes | 9,774,449 |
| Artifact SHA-256 inventory digest | `db1f0425f212d764d3f698a20b563a3356cd6932720d3da5365879f28cdf105f` |
| Compiled main bundle SHA-256 | `714bfb6eb674e87f5319d8f97e9cad18de77af83f3aab3c6f5eb29b49546640c` |

## Independent build

QC copied the current project source closure to:

`C:\Users\CPU13197\AppData\Local\Temp\giai-do-vit-f13a-qc-20260724`

and ran Cocos Creator against that isolated project, leaving the open editor
and producer workspace untouched. The resulting artifact is:

`C:\Users\CPU13197\AppData\Local\Temp\giai-do-vit-f13a-qc-20260724\build\feedback13a-qc\web-mobile`

The build contains `index.html`, runtime scripts, `base-runtime`, `main`, the
Base and Gearbox scenes, and `src/settings.json`. Settings confirm Creator
3.8.8, `debug=false`, Web Mobile and the Gearbox launch scene.

The build log contains exactly one
`build Task (web-mobile) Finished` marker, no `build failed` marker and no
unhandled failure. As in the previously accepted isolated build, the Cocos CLI
exited 36 after completing the artifact; worker shutdown/cache diagnostics are
post-build process noise and do not invalidate the complete artifact.

## Compiled corrective fact

The compiled `assets/main/index.js` contains exactly one plate projection
assignment matching:

```text
halfSprite.color = new Color(tint.r, tint.g, tint.b, 180)
```

in minified form, immediately after the two half-sprite loop. This proves the
tested source correction is present in the exact artifact exercised by the
runtime bucket.

No screenshot or visual-fidelity check was used.

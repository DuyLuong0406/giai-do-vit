# Project inputs

Place an immutable provider Game Reference Package at `inputs/game-reference/`. Validate it before Stage 0 analysis:

```bash
npm run validate:reference-package -- --package inputs/game-reference
```

Do not put credentials, caches or production save data under `inputs`.

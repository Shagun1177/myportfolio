# Cinematic vault → ID card transition

New files (all under `src/components/vault/`):
- `VaultSequence.tsx` – the reusable R3F component: idle vault, click-to-unlock, fracture, scatter, energy beam, hand-off callbacks.
- `vaultBuild.ts` – procedural 3D geometry: 4 segmented rings, armour plates, bolts, glowing channels, cross-braces, padlock, back plates, debris shards, crack ribbons.
- `vaultFx.ts` – GPU particle pool (sparks, trails, dissolve dust), glow/beam shaders, private reflection environment.

Minimal edits to existing files:
- `Hero.tsx` – adds `vaultStage` (`locked → opening → revealed`), anchors the vault to the ID-card wrapper, and starts the original card entrance (same duration/ease, same 2.05s/3.6s relative timers) when the vault reveals. The card JSX itself is untouched.
- `HeroCanvas.tsx` – mounts `VaultSequence` in the same scene as the holographic platform and holds the original intro clock at 1.0s (platform entrance already complete) until the reveal.

Behaviour notes:
- Only a click/tap on the padlock (or the "Click the lock to open" button, for keyboard users) starts the sequence. Hover only brightens the lock.
- `prefers-reduced-motion`: the vault is skipped; the ID card appears as it did before.
- Touch / <768px: "lite" build (fewer rings, bolts, shards, particles; no trails).
- Timeline constants are at the top of `VaultSequence.tsx`.

# Giải Đố Vít — Base Layer element/config map

## Mapping rule

Every executable Base element must resolve from the validated catalog snapshot
or a declared Base profile. Runtime-only state is listed separately. An object
with no authoritative config path cannot be silently created as gameplay.

## Base-owned elements

| Element / multiplicity | Config authority | Runtime projection | Runtime-only state |
| --- | --- | --- | --- |
| Catalog repository / 1 injected | catalog identity, digest and `authorityPolicy` | project-owned repository adapter | validated cache for future runs only |
| Board root / 1 | one exact `levels[levelIndex]` object | Cocos run root | lifecycle, terminal guard |
| View / 1 | `view.source-portrait-720x1280-v1` | portrait Canvas/camera/HUD projection | actual viewport normalization |
| Gameplay background / 1 | view profile plus `ui.source-gameplay-view` asset identity | source gameplay background/panel projection | no puzzle state; Base presentation lifetime only |
| Vietnamese level title / 1 | `levels[].displayNumber`, view locale and `ui.source-gameplay-view` | source label `Cấp độ : N` | immutable text projection for the current run |
| Direct close/cancel surface / 1 | `levels[].terminal.profileId` → `registries.terminalProfiles[]` plus `ui.source-gameplay-view` | source close button emits a typed exit request to orchestration | request-in-flight guard; confirmed cancellation invokes Base cleanup and returns no normal output |
| Full source layout / 1 | `sourceLayout` plus `geometry` | one complete board container | none after snapshot expansion |
| Layer / source-defined | normalized source layout order | ordered coverage/physics container | visibility and body state |
| Plate / 132 configured occurrences | every source plate instance and serialized transform | source plate prefab projection | remaining screws, velocity, fallen/removed state |
| Hole / 498 configured occurrences | source plate capacity and source hole anchors | tap target/collider | coverage contacts and screw presence |
| Screw / one per hole | color profile, palette and injected seed | source five-frame screw family | color, present/removed/transfer state |
| Flying screw / pooled | `motion.source-gameplay-v1` | transient source screw projection | route, destination reservation and motion cursor |
| Covered feedback | coverage plus motion profiles | rejection shake and ban cue | transient feedback trace only |
| Active target boxes / exactly 3 | derived target-color queue plus destination profile | three source `C_Box` projections, three slots each | target color, reservations, commits, replacement state |
| Temporary tray / exactly 1 | destination profile | source `C_SpBox`, five slots | reservations, committed colors, drain cursor |
| Box completion / transient | destination and progress profiles | full feedback, departure and replacement | one idempotent completion transaction |
| Compatible drain / queued | destination profile | screw transfer from tray to active box | scan order and active drain transaction |
| Progress bar/label / 1 | `progress.source-full-box-v1` | source bar and Vietnamese percentage label | remaining/total projection |
| Plate maintenance / 1 | `plates.source-lifecycle-v1` | body/collider visibility and cleanup | poll cursor, top layer and transforms |
| Tutorial root / 0 or 1 | `levels[].tutorial` and tutorial profile | source `GodFinger` projection | visible/dismissed state |
| Gameplay audio | Base-owned audio refs | injected audio adapter | playback handles only |
| Terminal snapshot / at most 1 | terminal profile and factual-output boundary | no required result-screen node | immutable pass/failure accounting |

The configured multiplicities include explicit reuse. Unique authored source
content remains eight layouts, 104 plates, 393 holes and 131 triples; ten
entries instantiate 132 plates, 498 holes and 166 triples.

## Registry-owned resources

The catalog declares ten source asset identities: four plate prefabs, the
five-color screw family, source gameplay view, target box, temporary tray,
progress UI and tutorial UI. It also declares all seven source audio identities
with UUID, format, duration and owner. Every Base level selects exactly five in
catalog order: `background`; `booster-collect` for completed target box;
`fly-back` for screw transfer; `treasure-click` for accepted screw opening; and
`ban` for covered rejection. Win and lose result audio are the two Gearbox Post
cues.

Every candidate `runtimePath` is null. Stage 2 must copy approved source media
into project-owned Cocos paths and pass a task-specific Resource Report before
any visible implementation starts.

## Runtime state is not authoring data

Coverage contacts, physics velocities, assigned colors, box target colors,
slot reservations, tray contents, transfer motion, completed boxes, progress,
top-layer selection and terminal facts are created during a run. They may be
shown in the Lab or stored as evidence, but never written back into the catalog
or used to construct another level.

## Elements outside Base ownership

| Visible or logical element | Owner | Boundary |
| --- | --- | --- |
| selector, arrows and locked-level messaging | Gearbox Preparation plus progression query | forms `levelIndex`; never supplies geometry |
| exit-confirmation modal, copy and confirm/dismiss composition | Gearbox Preparation orchestration | consumes the Base exit request; dismiss resumes the same run, confirm calls Base cancellation; owns no board fact |
| victory/failure result panels and confetti | Gearbox Post | interprets factual terminal result after Base ends |
| first-clear `X2` handoff | Gearbox Post/platform boundary | not a Base fact or side effect |
| highest unlocked level and reload persistence | retention | private saved state |
| rewards, wallet and economy | retention/platform | command results cannot enter Base output |
| portal auth, rankings and ads | optional integration | excluded from independent Base execution |

## External visual evidence

`REF-RT-*` and `USER-PORTRAIT-*` identifiers stay in Reference/QC-owned target
manifests. They can be mapped to future scenarios for comparison but are not
catalog fields, elements, assets, geometry or runtime lookup keys.

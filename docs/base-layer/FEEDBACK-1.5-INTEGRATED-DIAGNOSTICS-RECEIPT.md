# Feedback 1.5 integrated diagnostics receipt

The production `CocosBaseLayerComponent` owns a lifecycle-safe, read-only
`KEY_D` diagnostics shortcut. It registers on load and unregisters on destroy,
so integrated GearboxLab can emit objective Base runtime checkpoints without a
`BaseLayerLabComponent` or access to a browser-isolated global bridge.

The shortcut emits only when the exact D key is pressed. Its stable prefix is
`[GIAI_DO_VIT_BASE_RUNTIME_DIAGNOSTICS]`; the remainder of the line is JSON
with a `runtimeDiagnostics` field containing the same snapshot returned by the
production component API. No diagnostics are logged by default, and the path
does not mutate or decide gameplay state.

Independent QC still owns runtime/build evidence and the final verdict.

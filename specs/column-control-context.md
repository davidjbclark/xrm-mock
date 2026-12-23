# Column ownership and control event data (#137)

Scope: bound column ownership and independent privilege fixtures, standard control output dictionaries, and generated lookup PreSearch and tag-click contexts. Mocks own state; the existing form registry supplies ownership. No network or runtime dependency.

1. Given multiple controls and a later initialisation, each column returns its original entity and its configured create/read/update privileges. Defaults allow all three privileges and are independent.
2. Given named output fixtures, OnOutputChange handlers read current outputs, including falsy values. Missing outputs are absent and removed handlers stay silent. Other controls retain their data.
3. Given a lookup on a retained form, PreSearch and tag clicks receive its form and control. Custom contexts retain identity. Tag clicks use an explicit tag or the first selected value with the column name. Cancellation is shared within a dispatch and resets for the next dispatch; remaining handlers still run. Empty lookups without an explicit tag throw a clear fixture error.

Plausible wrong implementations read the latest global form, share default dictionaries, omit the field name, or stop handlers after cancellation. Separate form/control assertions and a second dispatch catch those errors.

- [x] Ownership and privilege regressions.
- [x] Output fixtures and existing dispatch preservation.
- [x] Generated/custom lookup contexts, tag data, cancellation and removed handlers.
- [x] Strict package consumer, full build and distribution checks.

Test-first evidence: the focused `column-control-context.test.ts` command with default/verbose reporters first produced 10 intended runtime failures (throwing stubs and missing contexts/tag data) and two preservation passes. All 12 cases now pass; the three affected files pass 39 tests. The strict consumer first rejected missing fixtures/overloads and then separately rejected seeded tag handlers' missing `getEventArgs`; both checks pass with generated declarations. An initially implicit empty string fixture was made explicitly null to test preservation of its seeded value.

Review against #137 and the architecture/style/verification constitution found no remaining deviations. The implementation reuses existing ownership and handler registration, preserves supplied context identity, keeps state on mocks and adds no runtime dependency. Full build passes 716 tests in 88 suites, lint, source/test checking, strict declarations and both module formats. The complete generated distribution check passes. Small additive implementation of existing stubs: minor release 3.29.0.

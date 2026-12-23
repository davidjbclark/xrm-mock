# Column ownership and control event data (#137)

Scope: bound column ownership and independent privilege fixtures, standard control output dictionaries, and generated lookup PreSearch and tag-click contexts. Mocks own state; the existing form registry supplies ownership. No network or runtime dependency.

1. Given multiple controls and a later initialisation, each column returns its original entity and its configured create/read/update privileges. Defaults allow all three privileges and are independent.
2. Given named output fixtures, OnOutputChange handlers read current outputs, including falsy values. Missing outputs are absent and removed handlers stay silent. Other controls retain their data.
3. Given a lookup on a retained form, PreSearch and tag clicks receive its form and control. Custom contexts retain identity. Tag clicks use an explicit tag or the first selected value with the column name. Cancellation is shared within a dispatch and resets for the next dispatch; remaining handlers still run. Empty lookups without an explicit tag throw a clear fixture error.

Plausible wrong implementations read the latest global form, share default dictionaries, omit the field name, or stop handlers after cancellation. Separate form/control assertions and a second dispatch catch those errors.

- [ ] Ownership and privilege regressions.
- [ ] Output fixtures and existing dispatch preservation.
- [ ] Generated/custom lookup contexts, tag data, cancellation and removed handlers.
- [ ] Strict package consumer, full build, distribution and packed/public module checks.

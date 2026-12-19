# Validate forms before saving (#126)

`AttributeMock` checks the current value, explicit validity and bound controls.
`EntityMock` checks table columns. `DataMock` also checks non-table attributes
before committing a save. `StandardControlMock` owns the notifications.

- [x] AC1. A save with a control error originally resolved. It now rejects and leaves the edit dirty. Clearing the error lets the retry commit and fire PostSave and OnLoad once.
- [x] AC2. `setIsValid` originally threw. An explicit error now invalidates the column, entity and form until cleared. An invalid non-table attribute blocks the form save while the entity stays valid.
- [x] AC3. An empty required column originally allowed a save. The save now fails when any bound control is visible and enabled. Hiding or disabling the last active control or supplying a value allows a retry.
- [x] AC4. Adding a notification returned `undefined` and setting an error discarded unrelated notifications. Adding now returns `true`. Clearing one error leaves other errors in force. A recommendation remains actionable and allows saving.
- [x] AC5. A legacy save originally fired PostSave for an invalid entity. It now skips PostSave. An error set by an async OnSave handler also stops a save before refresh and preserves the queued server response.
- [x] AC6. With an invalid non-table field, the legacy save fired PostSave once. The regression now verifies zero calls until the field is corrected, while the table itself stays valid.
- [x] AC7. Seeded numbers outside their bounds and text exceeding its maximum length previously passed `isValid()`. Both regression tests now reject the save and allow a retry at the configured limits.
- [x] AC8. After reinitialisation, a legacy OnSave handler invalidated the newer form. The regression now verifies that only the original form is invalidated and PostSave is skipped.

The [validation tests](../test/data/validation.test.ts), [control tests](../test/page/standardcontrol/standardcontrol.mock.test.ts) and [strict consumer](../test/consumer/consumer.ts) cover these cases. The consumer originally reported TS2554 for the optional message and TS2322 for the Boolean return. Both checks now pass.

# Run form load handlers (#128)

After seeding a form, call `await form.fireOnLoad()` on the mock returned by `XrmMockGenerator.getFormContext()`. `UiMock` owns the two UI subscriptions. `FormContextMock` runs the phases and `DataMock` dispatches data events.

- [x] AC1. Given a seeded form, remove a callback twice and load. Only the retained handlers run, in registration order. Form OnLoad precedes initial data OnLoad and Loaded comes last. UI events use the UI as source and data events use the entity. Initially `addOnLoad` threw and the [strict consumer](../test/consumer/consumer.ts) reported TS2339 for `fireOnLoad`. Both checks now pass.
- [x] AC2. Wait for async OnLoad handlers before the next phase, including handlers registered during load. Propagate rejection and skip later phases. The first runs advanced too early, swallowed a rejection and lacked `disableAsyncTimeout()`. The ordering, rejection and per-handler timeout tests now pass.
- [x] AC3. Save and refresh each keep their single data event with state Save or Refresh. Reinitialisation isolates handlers. A manually constructed form initially returned no owner for data OnLoad. The ownership and direct import checks now pass.

Review caught two more failures. A second form sharing the same data replaced the original owner, and a synchronous error left an earlier data handler's rejection unhandled. Both regressions now pass, along with all twelve [load tests](../test/formcontext/load.test.ts) in the 423-test build. The packed module also passed the strict consumer and the [README example](../README.md#test-a-form-event).

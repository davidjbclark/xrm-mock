# Move to the next process stage (#91)

Use the rendered process's ordered `StageMock` items as a linear path. `ProcessManagerMock` owns the transition. Branching, validation and cross-table moves can be simulated with a spy.

- [x] AC1. Advance one stage, mark the previous stage inactive and report `success` after the change. The callback is optional.
- [x] AC2. At the last stage report `end` and keep it active. Without an active stage report `invalid` and leave the path untouched.
- [x] AC3. A fresh form exposes a process manager that a test can stub without supplying a process. Preserve a supplied manager.

To simulate a required column blocking progression, configure the manager after initialisation.

```ts
const process = XrmMockGenerator.getFormContext().data.process;
jest.spyOn(process, "moveNext").mockImplementation(done => done?.("stageGate"));
```

The [three regression tests](../test/data/processmanager/processmanager.mock.test.ts) originally threw on `moveNext` or found no manager. All three now pass and the full build passed 388 tests.

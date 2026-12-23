# Business process events (#131)

`ProcessManagerMock` owns subscriptions, selection and transitions on the current linear path.
The form supplies the event owner. Separate process instances and path rules belong to #132 and #133.

- [x] AC1. Given either stage context, writing a shared variable updates the supplied context and can be read back. Both tests initially overflowed the stack.
- [x] AC2. Given a retained form, selecting a stage with `manager.selectStage(stageId)` raises OnStageSelected on that form's process without moving it. Handlers share variables only within one dispatch. Registration initially threw and the strict consumer rejected the handler and helper.
- [x] AC3. Given an active stage, moving or setting a stage reports the destination and direction before and after the change. A veto preserves the active and selected stages and suppresses OnStageChange. Initially registration and backward movement threw and explicit activation ignored the veto.
- [x] AC4. Given a rendered process, setting its status reports the requested status and stage. A veto leaves the original status in place and suppresses OnProcessStatusChange. Registration initially threw and the consumer required a callback.

For each event, remove one of several callbacks twice and check the remaining order. The Client API prepends [pre-stage](https://learn.microsoft.com/en-us/power-apps/developer/model-driven-apps/clientapi/reference/formcontext-data-process/eventhandlers/addonprestagechange) and [pre-status](https://learn.microsoft.com/en-us/power-apps/developer/model-driven-apps/clientapi/reference/formcontext-data-process/eventhandlers/addonpreprocessstatuschange) handlers and appends selection and change handlers.

Use `Next` and `Previous` from `Xrm.ProcessFlow.StageChangeDirection` in both phases. A veto reports `preventDefault` for a stage move and `invalid` for a status update. The [setActiveStage callback](https://learn.microsoft.com/en-us/power-apps/developer/model-driven-apps/clientapi/reference/formcontext-data-process/activestage/setactivestage) now reports `success` for a valid destination and `invalid` for a missing one. The old mock returned `active` and an empty string.

All sixteen [event tests](../test/data/processmanager/events.test.ts) and the [strict consumer](../test/consumer/consumer.ts) pass. Review also caught a second view taking ownership, a stale selection after switching processes and an invalid status reaching handlers. All three regressions are covered.

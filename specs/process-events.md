# Business process events (#131)

`ProcessManagerMock` owns subscriptions, selection and transitions on the current linear path.
The form supplies the event owner. Separate process instances and path rules belong to #132 and #133.

- [ ] AC1. Given either stage context, writing a shared variable updates the supplied context and can be read back.
- [ ] AC2. Given a retained form, selecting a stage with `manager.selectStage(stageId)` raises OnStageSelected on that form's process without moving it. Handlers share variables only within one dispatch.
- [ ] AC3. Given an active stage, moving or setting a stage reports the destination and direction before and after the change. A veto preserves the active and selected stages and suppresses OnStageChange.
- [ ] AC4. Given a rendered process, setting its status reports the requested status and stage. A veto leaves the original status in place and suppresses OnProcessStatusChange.

For each event, remove one of several callbacks twice and check the remaining order. The Client API prepends [pre-stage](https://learn.microsoft.com/en-us/power-apps/developer/model-driven-apps/clientapi/reference/formcontext-data-process/eventhandlers/addonprestagechange) and [pre-status](https://learn.microsoft.com/en-us/power-apps/developer/model-driven-apps/clientapi/reference/formcontext-data-process/eventhandlers/addonpreprocessstatuschange) handlers and appends selection and change handlers.

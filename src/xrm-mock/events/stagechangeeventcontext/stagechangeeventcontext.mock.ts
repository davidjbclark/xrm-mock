import { StageChangeEventArgumentsMock } from "../stagechangeeventarguments/stagechangeeventarguments.mock";
import { StageEventContextMock } from "../stageeventcontext.mock";

export class StageChangeEventContextMock extends StageEventContextMock<Xrm.Events.StageChangeEventArguments>
  implements Xrm.Events.StageChangeEventContext {
  constructor(eventContext: Xrm.Events.EventContext,
              eventArgs: Xrm.Events.StageChangeEventArguments = new StageChangeEventArgumentsMock()) {
    super(eventContext, eventArgs);
  }
}

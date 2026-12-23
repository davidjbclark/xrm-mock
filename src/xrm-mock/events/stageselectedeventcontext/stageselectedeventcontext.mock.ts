import { StageSelectedEventArgumentsMock } from "../stageselectedeventarguments/stageselectedeventarguments.mock";
import { StageEventContextMock } from "../stageeventcontext.mock";

export class StageSelectedEventContextMock extends StageEventContextMock<Xrm.Events.StageSelectedEventArguments>
  implements Xrm.Events.StageSelectedEventContext {
  constructor(eventContext: Xrm.Events.EventContext,
              eventArgs: Xrm.Events.StageSelectedEventArguments = new StageSelectedEventArgumentsMock()) {
    super(eventContext, eventArgs);
  }
}

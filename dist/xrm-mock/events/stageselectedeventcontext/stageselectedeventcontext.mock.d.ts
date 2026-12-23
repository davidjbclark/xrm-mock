/// <reference types="xrm" />
import { StageEventContextMock } from "../stageeventcontext.mock";
export declare class StageSelectedEventContextMock extends StageEventContextMock<Xrm.Events.StageSelectedEventArguments> implements Xrm.Events.StageSelectedEventContext {
    constructor(eventContext: Xrm.Events.EventContext, eventArgs?: Xrm.Events.StageSelectedEventArguments);
}

/// <reference types="xrm" />
import { StageEventContextMock } from "../stageeventcontext.mock";
export declare class StageChangeEventContextMock extends StageEventContextMock<Xrm.Events.StageChangeEventArguments> implements Xrm.Events.StageChangeEventContext {
    constructor(eventContext: Xrm.Events.EventContext, eventArgs?: Xrm.Events.StageChangeEventArguments);
}

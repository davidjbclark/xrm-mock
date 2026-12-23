/// <reference types="xrm" />
export declare class StageSelectedEventContextMock implements Xrm.Events.StageSelectedEventContext {
    private readonly eventContext;
    private readonly eventArgs;
    constructor(eventContext: Xrm.Events.EventContext, eventArgs?: Xrm.Events.StageSelectedEventArguments);
    getContext(): Xrm.GlobalContext;
    getDepth(): number;
    getEventSource(): Xrm.Attributes.Attribute | Xrm.Controls.Control | Xrm.Entity;
    getFormContext(): Xrm.FormContext;
    getSharedVariable<T>(key: string): T;
    setSharedVariable<T>(key: string, value: T): void;
    getEventArgs(): Xrm.Events.StageSelectedEventArguments;
}

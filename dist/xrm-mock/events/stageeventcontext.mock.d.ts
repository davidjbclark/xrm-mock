/// <reference types="xrm" />
export declare abstract class StageEventContextMock<TArgs> implements Xrm.Events.EventContext {
    private readonly eventContext;
    private readonly eventArgs;
    protected constructor(eventContext: Xrm.Events.EventContext, eventArgs: TArgs);
    getContext(): Xrm.GlobalContext;
    getDepth(): number;
    getEventSource(): Xrm.Attributes.Attribute | Xrm.Controls.Control | Xrm.Entity;
    getFormContext(): Xrm.FormContext;
    getSharedVariable<T>(key: string): T;
    setSharedVariable<T>(key: string, value: T): void;
    getEventArgs(): TArgs;
}

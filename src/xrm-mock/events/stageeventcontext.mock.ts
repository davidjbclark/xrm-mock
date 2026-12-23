export abstract class StageEventContextMock<TArgs> implements Xrm.Events.EventContext {
  protected constructor(private readonly eventContext: Xrm.Events.EventContext, private readonly eventArgs: TArgs) {}

  public getContext(): Xrm.GlobalContext {
    return this.eventContext.getContext();
  }

  public getDepth(): number {
    return this.eventContext.getDepth();
  }

  public getEventSource(): Xrm.Attributes.Attribute | Xrm.Controls.Control | Xrm.Entity {
    return this.eventContext.getEventSource();
  }

  public getFormContext(): Xrm.FormContext {
    return this.eventContext.getFormContext();
  }

  public getSharedVariable<T>(key: string): T {
    return this.eventContext.getSharedVariable(key);
  }

  public setSharedVariable<T>(key: string, value: T): void {
    this.eventContext.setSharedVariable(key, value);
  }

  public getEventArgs(): TArgs {
    return this.eventArgs;
  }
}

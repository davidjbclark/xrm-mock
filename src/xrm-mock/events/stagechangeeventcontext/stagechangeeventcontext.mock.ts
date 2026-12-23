import { StageChangeEventArgumentsMock } from "../stagechangeeventarguments/stagechangeeventarguments.mock";

export class StageChangeEventContextMock implements Xrm.Events.StageChangeEventContext {
  constructor(private readonly eventContext: Xrm.Events.EventContext,
              private readonly eventArgs: Xrm.Events.StageChangeEventArguments = new StageChangeEventArgumentsMock()) {}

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

  public getEventArgs(): Xrm.Events.StageChangeEventArguments {
    return this.eventArgs;
  }
}

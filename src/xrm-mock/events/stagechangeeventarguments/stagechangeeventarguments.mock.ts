export class StageChangeEventArgumentsMock implements Xrm.Events.StageChangeEventArguments {
  private defaultPrevented = false;

  constructor(private readonly stage?: Xrm.ProcessFlow.Stage,
              private readonly direction?: Xrm.ProcessFlow.StageChangeDirection) {}

  public preventDefault(): void {
    this.defaultPrevented = true;
  }

  public isDefaultPrevented(): boolean {
    return this.defaultPrevented;
  }

  public getDirection(): Xrm.ProcessFlow.StageChangeDirection {
    return this.direction;
  }

  public getStage(): Xrm.ProcessFlow.Stage {
    return this.stage;
  }
}

export class StageSelectedEventArgumentsMock implements Xrm.Events.StageSelectedEventArguments {
  constructor(private readonly stage?: Xrm.ProcessFlow.Stage) {}

  public getStage(): Xrm.ProcessFlow.Stage {
    return this.stage;
  }
}

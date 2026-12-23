/// <reference types="xrm" />
export declare class StageSelectedEventArgumentsMock implements Xrm.Events.StageSelectedEventArguments {
    private readonly stage?;
    constructor(stage?: Xrm.ProcessFlow.Stage);
    getStage(): Xrm.ProcessFlow.Stage;
}

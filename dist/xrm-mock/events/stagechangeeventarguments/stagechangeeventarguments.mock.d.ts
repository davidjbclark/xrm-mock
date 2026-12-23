/// <reference types="xrm" />
export declare class StageChangeEventArgumentsMock implements Xrm.Events.StageChangeEventArguments {
    private readonly stage?;
    private readonly direction?;
    private defaultPrevented;
    constructor(stage?: Xrm.ProcessFlow.Stage, direction?: Xrm.ProcessFlow.StageChangeDirection);
    preventDefault(): void;
    isDefaultPrevented(): boolean;
    getDirection(): Xrm.ProcessFlow.StageChangeDirection;
    getStage(): Xrm.ProcessFlow.Stage;
}

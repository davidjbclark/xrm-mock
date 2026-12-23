import { removeHandler } from "../../../xrm-mock-generator/helpers/array.helper";
import { EventContextMock, IEventContextComponents } from "../../events/eventcontext/eventcontext.mock";
import { EventContextWithEventArgsMock } from "../../events/eventcontextwitheventargs.mock";
import { StageChangeEventArgumentsMock } from "../../events/stagechangeeventarguments/stagechangeeventarguments.mock";
import { StageChangeEventContextMock } from "../../events/stagechangeeventcontext/stagechangeeventcontext.mock";
import { StageSelectedEventArgumentsMock } from "../../events/stageselectedeventarguments/stageselectedeventarguments.mock";
import { StageSelectedEventContextMock } from "../../events/stageselectedeventcontext/stageselectedeventcontext.mock";
import { createEvent } from "../../formcontext/formcontext.mock";
import { ProcessMock } from "../process/process.mock";
import { StageMock } from "../stage/stage.mock";

export class ProcessManagerMock implements Xrm.ProcessFlow.ProcessManager {
    public enabledProcesses: Xrm.Page.Process[] | Xrm.ProcessFlow.ProcessDictionary;
    private readonly preStatusChangeHandlers: Xrm.Events.ProcessStatusChangeHandler[] = [];
    private readonly statusChangeHandlers: Xrm.Events.ProcessStatusChangeHandler[] = [];
    private readonly preStageChangeHandlers: Xrm.Events.StageChangeEventHandler[] = [];
    private readonly stageChangeHandlers: Xrm.Events.StageChangeEventHandler[] = [];
    private readonly stageSelectedHandlers: Xrm.Events.StageSelectedEventHandler[] = [];
    private selectedStage?: Xrm.ProcessFlow.Stage;

    constructor(enabledProcesses: Xrm.ProcessFlow.Process[]) {
        this.enabledProcesses = enabledProcesses;
    }

    public addOnPreProcessStatusChange(handler: Xrm.Events.ProcessStatusChangeHandler): void {
        this.preStatusChangeHandlers.unshift(handler);
    }

    public addOnPreStageChange(handler: Xrm.Events.StageChangeEventHandler): void {
        this.preStageChangeHandlers.unshift(handler);
    }

    public removeOnPreProcessStatusChange(handler: Xrm.Events.ProcessStatusChangeHandler): void {
        removeHandler(this.preStatusChangeHandlers, handler);
    }

    public removeOnPreStageChange(handler: Xrm.Events.StageChangeEventHandler): void {
        removeHandler(this.preStageChangeHandlers, handler);
    }

    public getActiveProcess(): Xrm.ProcessFlow.Process {
        return (this.enabledProcesses as Xrm.ProcessFlow.Process[]).filter((p) => {
            return p.isRendered();
        })[0] || undefined;
    }

    public setActiveProcess(processId: string, callbackFunction?: Xrm.ProcessFlow.ProcessCallbackDelegate): void {
        const activeProcess = this.getActiveProcess();
        if (activeProcess) {
            const newProcess = (this.enabledProcesses as Xrm.ProcessFlow.Process[]).filter((p) => {
                return p.getId() === processId;
            })[0] || undefined;

            if (newProcess && newProcess !== activeProcess) {
                activeProcess.isRendered = () => false;
                newProcess.isRendered = () => true;
                this.selectedStage = undefined;
            }
        }
    }

    public setActiveProcessInstance(processInstanceId: string,
                                    callbackFunction: Xrm.ProcessFlow.SetProcessInstanceDelegate): void {
        throw new Error("set active process instance not implemented.");
    }

    public getProcessInstances(callbackFunction: Xrm.ProcessFlow.GetProcessInstancesDelegate): void {
        throw new Error("get process instances not implemented.");
    }

    public addOnProcessStatusChange(handler: Xrm.Events.ProcessStatusChangeHandler): void {
        this.statusChangeHandlers.push(handler);
    }

    public removeOnProcessStatusChange(handler: Xrm.Events.ProcessStatusChangeHandler): void {
        removeHandler(this.statusChangeHandlers, handler);
    }

    public getInstanceId(): string {
        const activeProcess = this.getActiveProcess();
        const instanceId = activeProcess.getId() || "";
        return instanceId;
    }

    public getInstanceName(): string {
        const activeProcess = this.getActiveProcess();
        const instanceName = activeProcess.getName();
        return instanceName;
    }

    public getStatus(): Xrm.ProcessFlow.ProcessStatus {
        return this.getActiveProcess()?.getStatus();
    }

    public setStatus(status: Xrm.ProcessFlow.ProcessStatus, callbackFunction?: Xrm.ProcessFlow.ProcessSetStatusDelegate): void {
        const process = this.getActiveProcess();
        // The documented failure result is missing from ProcessSetStatusDelegate.
        const invalid = "invalid" as Xrm.ProcessFlow.ProcessStatus;
        if (!(process instanceof ProcessMock) || !["active", "aborted", "finished"].includes(status)) {
            callbackFunction?.(invalid);
            return;
        }
        if (process.getStatus() !== status) {
            if (!this.fireStatusChange(this.preStatusChangeHandlers, status)) {
                callbackFunction?.(invalid);
                return;
            }
            process.status = status;
            this.fireStatusChange(this.statusChangeHandlers, status);
        }
        callbackFunction?.(status);
    }

    public getActiveStage(): StageMock | Xrm.ProcessFlow.Stage {
        return this.getActiveProcess()?.getStages()?.get().find(stage => stage.getStatus() === "active");
    }

    public setActiveStage(stageId: string, callbackFunction?: Xrm.ProcessFlow.ProcessCallbackDelegate): void {
        this.changeStage(stageId, callbackFunction);
    }

    public getActivePath(): Xrm.Collection.ItemCollection<Xrm.ProcessFlow.Stage> {
        throw new Error("get active path not implemented");
    }

    public getEnabledProcesses(callbackFunction: (enabledProcesses: Xrm.ProcessFlow.ProcessDictionary) => void): void {
        callbackFunction(this.enabledProcesses as Xrm.ProcessFlow.ProcessDictionary);
    }

    public getSelectedStage(): Xrm.ProcessFlow.Stage {
        return this.selectedStage ?? this.getActiveStage();
    }

    /** Simulate selecting a stage in the process control without activating it. */
    public selectStage(stageId: string): void {
        const stage = this.getActiveProcess()?.getStages()?.get().find(item => item.getId() === stageId);
        if (!stage) return;
        this.selectedStage = stage;
        const args = new StageSelectedEventArgumentsMock(stage);
        this.dispatch(this.stageSelectedHandlers, event =>
            new StageSelectedEventContextMock(new EventContextMock(event), args));
    }

    public addOnStageChange(handler: Xrm.Events.StageChangeEventHandler): void {
        this.stageChangeHandlers.push(handler);
    }

    public addOnStageSelected(handler: Xrm.Events.StageSelectedEventHandler): void {
        this.stageSelectedHandlers.push(handler);
    }

    public removeOnStageChange(handler: Xrm.Events.StageChangeEventHandler): void {
        removeHandler(this.stageChangeHandlers, handler);
    }

    public removeOnStageSelected(handler: Xrm.Events.StageSelectedEventHandler): void {
        removeHandler(this.stageSelectedHandlers, handler);
    }

    public moveNext(callbackFunction?: Xrm.ProcessFlow.ProcessCallbackDelegate): void {
        this.changeStage(1, callbackFunction);
    }

    public movePrevious(callbackFunction?: Xrm.ProcessFlow.ProcessCallbackDelegate): void {
        this.changeStage(-1, callbackFunction);
    }

    private changeStage(target: string | 1 | -1, callbackFunction?: Xrm.ProcessFlow.ProcessCallbackDelegate): void {
        const stages = this.getActiveProcess()?.getStages()?.get() ?? [];
        const index = stages.findIndex(stage => stage.getStatus() === "active");
        const current = stages[index];
        if ((index < 0 && typeof target === "number") || (this.selectedStage && current !== this.selectedStage)) {
            callbackFunction?.("invalid");
            return;
        }
        const next = typeof target === "string" ? stages.findIndex(stage => stage.getId() === target) : index + target;
        const destination = stages[next];
        if (!destination && typeof target === "number") {
            callbackFunction?.(target === 1 ? "end" : "beginning");
            return;
        }
        if (!(destination instanceof StageMock) || (current && !(current instanceof StageMock))) {
            callbackFunction?.("invalid");
            return;
        }
        if (current === destination) {
            callbackFunction?.("success");
            return;
        }
        const direction = next > index ? "Next" : "Previous";
        if (!this.fireStageChange(this.preStageChangeHandlers, destination, direction)) {
            callbackFunction?.("preventDefault");
            return;
        }
        if (current instanceof StageMock) current._setStatus("inactive");
        destination._setStatus("active");
        this.selectedStage = destination;
        this.fireStageChange(this.stageChangeHandlers, destination, direction);
        callbackFunction?.("success");
    }

    private fireStageChange(handlers: Xrm.Events.StageChangeEventHandler[], stage: Xrm.ProcessFlow.Stage,
                            direction: Xrm.ProcessFlow.StageChangeDirection): boolean {
        const args = new StageChangeEventArgumentsMock(stage, direction);
        this.dispatch(handlers, event => new StageChangeEventContextMock(new EventContextMock(event), args));
        return !args.isDefaultPrevented();
    }

    private fireStatusChange(handlers: Xrm.Events.ProcessStatusChangeHandler[], status: Xrm.ProcessFlow.ProcessStatus): boolean {
        const stage = this.getActiveStage();
        let prevented = false;
        const eventArgs: Xrm.Events.ProcessStatusChangedEventArguments = {
            getStage: () => stage,
            getStatus: () => status,
            preventDefault: () => { prevented = true; },
        };
        this.dispatch(handlers, event => new EventContextWithEventArgsMock({ ...event, eventArgs }));
        return !prevented;
    }

    private dispatch<T extends Xrm.Events.EventContext>(handlers: ((event: T) => void)[],
                                                         createContext: (event: IEventContextComponents) => T): void {
        if (!handlers.length) return;
        const event = createEvent(this);
        handlers.slice().forEach((handler, depth) => handler(createContext({ ...event, depth })));
    }
}

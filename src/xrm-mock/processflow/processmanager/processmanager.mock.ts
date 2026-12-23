import { removeHandler } from "../../../xrm-mock-generator/helpers/array.helper";
import { EventContextMock, IEventContextComponents } from "../../events/eventcontext/eventcontext.mock";
import { StageChangeEventArgumentsMock } from "../../events/stagechangeeventarguments/stagechangeeventarguments.mock";
import { StageChangeEventContextMock } from "../../events/stagechangeeventcontext/stagechangeeventcontext.mock";
import { StageSelectedEventArgumentsMock } from "../../events/stageselectedeventarguments/stageselectedeventarguments.mock";
import { StageSelectedEventContextMock } from "../../events/stageselectedeventcontext/stageselectedeventcontext.mock";
import { createEvent } from "../../formcontext/formcontext.mock";
import { StageMock } from "../stage/stage.mock";

export class ProcessManagerMock implements Xrm.ProcessFlow.ProcessManager {
    public enabledProcesses: Xrm.Page.Process[] | Xrm.ProcessFlow.ProcessDictionary;
    private readonly preStageChangeHandlers: Xrm.Events.StageChangeEventHandler[] = [];
    private readonly stageChangeHandlers: Xrm.Events.StageChangeEventHandler[] = [];
    private readonly stageSelectedHandlers: Xrm.Events.StageSelectedEventHandler[] = [];
    private selectedStage?: Xrm.ProcessFlow.Stage;

    constructor(enabledProcesses: Xrm.ProcessFlow.Process[]) {
        this.enabledProcesses = enabledProcesses;
    }

    public addOnPreProcessStatusChange(handler: Xrm.Events.ProcessStatusChangeHandler): void {
        throw new Error("Method not implemented.");
    }

    public addOnPreStageChange(handler: Xrm.Events.StageChangeEventHandler): void {
        this.preStageChangeHandlers.unshift(handler);
    }

    public removeOnPreProcessStatusChange(handler: Xrm.Events.ProcessStatusChangeHandler): void {
        throw new Error("Method not implemented.");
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

            if (newProcess) {
                activeProcess.isRendered = () => false;
                newProcess.isRendered = () => true;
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
        throw new Error("add on process status change not implemented.");
    }

    public removeOnProcessStatusChange(handler: Xrm.Events.ProcessStatusChangeHandler): void {
        throw new Error("remove on process status change not implemented.");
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
        throw new Error("get status not implemented.");
    }

    public setStatus(status: Xrm.ProcessFlow.ProcessStatus, callbackFunction: Xrm.ProcessFlow.ProcessSetStatusDelegate): void {
        throw new Error("set status not implemented.");
    }

    public getActiveStage(): StageMock | Xrm.ProcessFlow.Stage {
        return this.getActiveProcess()?.getStages()?.get().find(stage => stage.getStatus() === "active");
    }

    public setActiveStage(stageId: string, callbackFunction?: Xrm.ProcessFlow.ProcessCallbackDelegate): void {
        const activeProcess = this.getActiveProcess();
        const stages = activeProcess.getStages();
        let setStatus = "";

        stages.forEach((s: StageMock): void => {
            if (s.getId() === stageId) {
                s._setStatus("active");
                setStatus = "active";
            } else {
                s._setStatus("inactive");
            }
        });

        if (callbackFunction) {
            callbackFunction(setStatus);
        }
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
        this.dispatch(this.stageSelectedHandlers, event => new StageSelectedEventContextMock(new EventContextMock(event), args));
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
        const stages = this.getActiveProcess()?.getStages()?.get() ?? [];
        const index = stages.findIndex(stage => stage.getStatus() === "active");
        if (index < 0) {
            callbackFunction?.("invalid");
            return;
        }
        const current = stages[index];
        const next = stages[index + 1];
        if (!next) {
            callbackFunction?.("end");
            return;
        }
        if (!(current instanceof StageMock && next instanceof StageMock)) {
            callbackFunction?.("invalid");
            return;
        }
        this.changeStage(current, next, "Next", callbackFunction);
    }

    private changeStage(current: StageMock, destination: StageMock, direction: Xrm.ProcessFlow.StageChangeDirection,
                        callbackFunction?: Xrm.ProcessFlow.ProcessCallbackDelegate): void {
        const before = new StageChangeEventArgumentsMock(destination, direction);
        this.dispatch(this.preStageChangeHandlers, event => new StageChangeEventContextMock(new EventContextMock(event), before));
        if (before.isDefaultPrevented()) {
            callbackFunction?.("preventDefault");
            return;
        }
        current._setStatus("inactive");
        destination._setStatus("active");
        this.selectedStage = destination;
        const after = new StageChangeEventArgumentsMock(destination, direction);
        this.dispatch(this.stageChangeHandlers, event => new StageChangeEventContextMock(new EventContextMock(event), after));
        callbackFunction?.("success");
    }

    private dispatch<T extends Xrm.Events.EventContext>(handlers: ((event: T) => void)[],
            createContext: (event: IEventContextComponents) => T): void {
        const event = createEvent(this);
        handlers.slice().forEach((handler, depth) => handler(createContext({ ...event, depth })));
    }

    public movePrevious(callbackFunction?: Xrm.ProcessFlow.ProcessCallbackDelegate): void {
        throw new Error("move previous not implemented");
    }
}

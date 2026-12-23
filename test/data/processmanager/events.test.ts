import {
    FormContextMock, ItemCollectionMock, ProcessManagerMock, ProcessMock, StageChangeEventContextMock, StageMock,
    StageSelectedEventContextMock, XrmMockGenerator,
} from "../../../src";

describe("Stage event contexts", () => {
    beforeEach(() => { XrmMockGenerator.initialise(); });

    it.each([StageChangeEventContextMock, StageSelectedEventContextMock])(
        "%p shares variables with the supplied context", Context => {
            const parent = XrmMockGenerator.getEventContext();
            const event = new Context(parent);
            parent.setSharedVariable("record", "account");

            event.setSharedVariable("checked", true);

            expect(event.getSharedVariable("checked")).toBe(true);
            expect(parent.getSharedVariable("checked")).toBe(true);
            expect(event.getSharedVariable("record")).toBe("account");
        },
    );
});

describe("Process events", () => {
    let first: StageMock;
    let last: StageMock;
    let manager: ProcessManagerMock;
    let owner: Xrm.FormContext;

    beforeEach(() => {
        first = new StageMock("1", "Qualify", "active");
        last = new StageMock("2", "Close", "inactive");
        manager = new ProcessManagerMock([new ProcessMock({
            rendered: true, stages: new ItemCollectionMock([first, last]), status: "active",
        })]);
        XrmMockGenerator.initialise({ process: manager });
        owner = XrmMockGenerator.getFormContext();
    });

    it("starts with the active stage selected without notifying subscribers", () => {
        const selected = jest.fn();
        owner.data.process.addOnStageSelected(selected);
        expect(owner.data.process.getSelectedStage()).toBe(first);
        expect(selected).not.toHaveBeenCalled();
    });

    it("keeps the process owner when a second view reuses form data", () => {
        const other = new FormContextMock(owner.data, owner.ui);
        const owners: Xrm.FormContext[] = [];
        manager.addOnStageSelected(event => owners.push(event.getFormContext()));
        manager.selectStage("2");
        expect(owners).toHaveLength(1);
        expect(owners[0]).not.toBe(other);
        expect(owners[0]).toBe(owner);
    });

    it("drops a stale selection when switching processes", () => {
        const next = new StageMock("3", "Service", "active");
        const service = new ProcessMock({ id: "service", stages: new ItemCollectionMock([next]) });
        const process = new ProcessManagerMock([manager.getActiveProcess(), service]);
        XrmMockGenerator.initialise({ process });
        process.selectStage("2");
        process.setActiveProcess("missing");
        expect(process.getSelectedStage()).toBe(last);
        process.setActiveProcess("service");
        expect(process.getSelectedStage()).toBe(next);
    });

    it("selects without moving and shares variables only between handlers of that selection", () => {
        const parent = XrmMockGenerator.getEventContext();
        const readings: boolean[] = [];
        const stages: Xrm.ProcessFlow.Stage[] = [];
        const removed = jest.fn();
        manager.addOnStageSelected(event => {
            expect(event.getFormContext()).toBe(owner);
            expect(event.getContext()).toBe(parent.getContext());
            expect(event.getEventSource()).toBe(owner.data.process);
            expect(event.getDepth()).toBe(0);
            const stage = event.getEventArgs().getStage();
            expect(stage).toBe(manager.getSelectedStage());
            stages.push(stage);
            readings.push(event.getSharedVariable("checked"));
            event.setSharedVariable("checked", true);
        });
        manager.addOnStageSelected(removed);
        manager.addOnStageSelected(event => {
            expect(event.getDepth()).toBe(1);
            readings.push(event.getSharedVariable("checked"));
        });
        manager.removeOnStageSelected(removed);
        manager.removeOnStageSelected(removed);

        XrmMockGenerator.initialise();
        manager.selectStage("2");
        manager.selectStage("missing");
        expect(manager.getSelectedStage()).toBe(last);
        expect(manager.getActiveStage()).toBe(first);
        manager.selectStage("1");

        expect(stages).toEqual([last, first]);
        expect(readings).toEqual([undefined, true, undefined, true]);
        expect(parent.getSharedVariable("checked")).toBeUndefined();
        expect(removed).not.toHaveBeenCalled();
    });

    it("reports the destination before and after moveNext, removing only the given handlers", () => {
        const calls: string[] = [];
        const record = (name: string) => (event: Xrm.Events.StageChangeEventContext) => {
            expect(event.getFormContext()).toBe(owner);
            expect(event.getEventSource()).toBe(manager);
            expect(event.getEventArgs().getStage()).toBe(last);
            expect(event.getEventArgs().getDirection()).toBe("Next");
            calls.push(name + " " + manager.getActiveStage().getName());
            if (event.getDepth() === 0) {
                expect(event.getSharedVariable("phase")).toBeUndefined();
                event.setSharedVariable("phase", name);
            } else {
                expect(event.getSharedVariable("phase")).toBe(name === "pre1" ? "pre2" : "post1");
            }
        };
        const removed = record("removed");
        manager.addOnPreStageChange(record("pre1"));
        manager.addOnPreStageChange(removed);
        manager.addOnPreStageChange(record("pre2"));
        manager.removeOnPreStageChange(removed);
        manager.removeOnPreStageChange(removed);
        manager.addOnStageChange(record("post1"));
        manager.addOnStageChange(removed);
        manager.addOnStageChange(record("post2"));
        manager.removeOnStageChange(removed);
        manager.removeOnStageChange(removed);

        manager.selectStage("1");
        XrmMockGenerator.initialise();
        owner.data.process.moveNext(result => calls.push(result));
        owner.data.process.moveNext(result => calls.push(result));

        expect(calls).toEqual(["pre2 Qualify", "pre1 Qualify", "post1 Close", "post2 Close", "success", "end"]);
        expect(manager.getSelectedStage()).toBe(last);
    });

    it("vetoes moveNext for one attempt without changing the stage or calling OnStageChange", () => {
        const veto: Xrm.Events.StageChangeEventHandler = event => event.getEventArgs().preventDefault();
        const changed = jest.fn();
        const callback = jest.fn();
        manager.addOnStageChange(changed);
        manager.addOnPreStageChange(veto);
        manager.moveNext(callback);

        expect(callback).toHaveBeenCalledWith("preventDefault");
        expect(manager.getActiveStage()).toBe(first);
        expect(manager.getSelectedStage()).toBe(first);
        expect(last.getStatus()).toBe("inactive");
        expect(changed).not.toHaveBeenCalled();

        manager.removeOnPreStageChange(veto);
        manager.moveNext(callback);
        expect(callback).toHaveBeenLastCalledWith("success");
        expect(changed).toHaveBeenCalledTimes(1);
        expect(manager.getActiveStage()).toBe(last);
    });

    it.each(["movePrevious", "setActiveStage"])("honours a veto and reports Previous for %s", method => {
        manager.moveNext();
        const events: string[] = [];
        let cancel = true;
        manager.addOnPreStageChange(event => {
            const args = event.getEventArgs();
            expect(args.getStage()).toBe(first);
            expect(manager.getActiveStage()).toBe(last);
            events.push("before " + args.getDirection());
            if (cancel) args.preventDefault();
        });
        manager.addOnStageChange(event => {
            const args = event.getEventArgs();
            expect(args.getStage()).toBe(first);
            expect(manager.getActiveStage()).toBe(first);
            events.push("after " + args.getDirection());
        });
        const goBack = (callback?: Xrm.ProcessFlow.ProcessCallbackDelegate) => {
            if (method === "movePrevious") manager.movePrevious(callback);
            else manager.setActiveStage("1", callback);
        };

        goBack(result => events.push(result));
        expect(manager.getSelectedStage()).toBe(last);
        expect(manager.getActiveStage()).toBe(last);
        expect(events).toEqual(["before Previous", "preventDefault"]);

        cancel = false;
        goBack(result => events.push(result));
        expect(manager.getSelectedStage()).toBe(first);
        expect(events).toEqual(["before Previous", "preventDefault", "before Previous", "after Previous", "success"]);
    });

    it("skips stage events at the beginning, on the current stage and for an unknown destination", () => {
        const handler = jest.fn();
        const callback = jest.fn();
        manager.addOnPreStageChange(handler);
        manager.addOnStageChange(handler);
        manager.setActiveStage("1");
        manager.setActiveStage("missing", callback);
        expect(callback).toHaveBeenCalledWith("invalid");
        expect(manager.getActiveStage()).toBe(first);
        manager.movePrevious(callback);
        expect(callback).toHaveBeenCalledWith("beginning");
        expect(handler).not.toHaveBeenCalled();
    });

    it("does not dispatch a change while another stage is selected", () => {
        manager.selectStage("2");
        const handler = jest.fn();
        manager.addOnPreStageChange(handler);
        manager.addOnStageChange(handler);
        const outcomes: string[] = [];
        manager.moveNext(result => outcomes.push(result));
        manager.setActiveStage("2", result => outcomes.push(result));
        expect(outcomes).toEqual(["invalid", "invalid"]);
        expect(manager.getActiveStage()).toBe(first);
        expect(manager.getSelectedStage()).toBe(last);
        expect(handler).not.toHaveBeenCalled();
    });

    it("dispatches status handlers around the update and removes each by identity", () => {
        const calls: string[] = [];
        const record = (name: string) => (event: Xrm.Events.ProcessStatusChangedEventContext) => {
            expect(event.getFormContext()).toBe(owner);
            expect(event.getEventSource()).toBe(manager);
            expect(event.getEventArgs().getStage()).toBe(first);
            expect(event.getEventArgs().getStatus()).toBe("aborted");
            calls.push(name + " " + manager.getStatus());
        };
        const removed = record("removed");
        manager.addOnPreProcessStatusChange(record("pre1"));
        manager.addOnPreProcessStatusChange(removed);
        manager.addOnPreProcessStatusChange(record("pre2"));
        manager.removeOnPreProcessStatusChange(removed);
        manager.removeOnPreProcessStatusChange(removed);
        manager.addOnProcessStatusChange(record("post1"));
        manager.addOnProcessStatusChange(removed);
        manager.addOnProcessStatusChange(record("post2"));
        manager.removeOnProcessStatusChange(removed);
        manager.removeOnProcessStatusChange(removed);

        XrmMockGenerator.initialise();
        owner.data.process.setStatus("aborted", result => calls.push(result));
        owner.data.process.setStatus("aborted");

        expect(calls).toEqual(["pre2 active", "pre1 active", "post1 aborted", "post2 aborted", "aborted"]);
        expect(manager.getActiveProcess().getStatus()).toBe("aborted");
        expect(manager.getActiveStage()).toBe(first);
    });

    it("keeps the previous status and stage after cancellation and permits a retry", () => {
        manager.moveNext();
        const changed = jest.fn();
        const callback = jest.fn();
        const veto: Xrm.Events.ProcessStatusChangeHandler = event => {
            expect(event.getEventArgs().getStage()).toBe(last);
            expect(event.getEventArgs().getStatus()).toBe("finished");
            event.getEventArgs().preventDefault();
        };
        manager.addOnProcessStatusChange(changed);
        manager.addOnPreProcessStatusChange(veto);
        manager.setStatus("finished", callback);
        expect(callback).toHaveBeenCalledWith("invalid");
        expect(manager.getStatus()).toBe("active");
        expect(manager.getActiveStage()).toBe(last);
        expect(changed).not.toHaveBeenCalled();

        manager.removeOnPreProcessStatusChange(veto);
        manager.setStatus("finished", callback);
        expect(manager.getStatus()).toBe("finished");
        expect(callback).toHaveBeenLastCalledWith("finished");
        expect(changed).toHaveBeenCalledTimes(1);
    });

    it("reports an invalid status change on an empty form without firing events", () => {
        XrmMockGenerator.initialise();
        const process = XrmMockGenerator.getFormContext().data.process;
        const callback = jest.fn();
        const handler = jest.fn();
        process.addOnPreProcessStatusChange(handler);
        process.addOnProcessStatusChange(handler);
        process.setStatus("finished", callback);
        expect(callback).toHaveBeenCalledWith("invalid");
        expect(handler).not.toHaveBeenCalled();
    });

    it("rejects an unknown status from JavaScript without dispatching handlers", () => {
        const handler = jest.fn();
        const callback = jest.fn();
        manager.addOnPreProcessStatusChange(handler);
        manager.addOnProcessStatusChange(handler);
        manager.setStatus("missing" as Xrm.ProcessFlow.ProcessStatus, callback);
        expect(callback).toHaveBeenCalledWith("invalid");
        expect(manager.getStatus()).toBe("active");
        expect(handler).not.toHaveBeenCalled();
    });
});

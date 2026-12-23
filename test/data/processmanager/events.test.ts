import {
    ItemCollectionMock, ProcessManagerMock, ProcessMock, StageChangeEventContextMock, StageMock,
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
});

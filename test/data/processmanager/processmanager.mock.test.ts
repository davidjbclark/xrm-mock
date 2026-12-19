import { ItemCollectionMock } from "../../../src/xrm-mock/collection/itemcollection/itemcollection.mock";
import { ProcessMock } from "../../../src/xrm-mock/processflow/process/process.mock";
import { ProcessManagerMock } from "../../../src/xrm-mock/processflow/processmanager/processmanager.mock";
import { StageMock } from "../../../src/xrm-mock/processflow/stage/stage.mock";
import { StepMock } from "../../../src/xrm-mock/processflow/step/step.mock";
import { XrmMockGenerator } from "../../../src/xrm-mock-generator";

describe("Xrm.ProcessFlow.ProcessManager Mock", () => {
    let stage1: StageMock;
    let stage2: StageMock;
    let process1: ProcessMock;
    let process2: ProcessMock;
    let processManager: ProcessManagerMock;

    beforeEach(() => {
        const firstNameStep = new StepMock("First Name", "firstname", false);
        const lastNameStep = new StepMock("Last Name", "lastname", false);
        stage1 = new StageMock("6001", "Start", "active", undefined, [firstNameStep]);
        stage2 = new StageMock("6002", "Finish", "inactive", undefined, [lastNameStep]);

        process1 = new ProcessMock({
            id: "4444",
            name: "Sales Process",
            rendered: true,
            stages: new ItemCollectionMock<StageMock>([stage1, stage2]),
            status: "active",
        });
        process2 = new ProcessMock({
            id: "5555",
            name: "Service Process",
            rendered: false,
            stages: new ItemCollectionMock<StageMock>([stage1, stage2]),
            status: "finished",
        });
        processManager = new ProcessManagerMock([process1, process2]);
    });

    it("should initialise", () => {
        expect(processManager).toBeDefined();
    });

    it("should have Sales Process active", () => {
        expect(processManager.getActiveProcess()).toBe(process1);
        expect(processManager.getActiveProcess()).not.toBe(process2);
    });

    it("should set Service Process active", () => {
        expect(processManager.getActiveProcess()).toBe(process1);
        expect(processManager.getActiveProcess()).not.toBe(process2);

        processManager.setActiveProcess("5555");
        expect(processManager.getActiveProcess()).toBe(process2);
        expect(processManager.getActiveProcess()).not.toBe(process1);
    });

    it("should get instance id of the active process", () => {
        expect(processManager.getInstanceId()).toBe("4444");
    });

    it("should get instance name of the active process", () => {
        expect(processManager.getInstanceName()).toBe("Sales Process");
    });

    it("should get the active stage", () => {
        const activeStage = processManager.getActiveStage();
        expect(activeStage).toBe(stage1);
    });

    describe("moveNext", () => {
        beforeEach(() => { XrmMockGenerator.initialise({ process: processManager }); });

        it("advances one stage before reporting success and stops at the end", () => {
            const last = new StageMock("6003", "Close", "inactive");
            process1.stages = new ItemCollectionMock([stage1, stage2, last]);
            const process = XrmMockGenerator.getFormContext().data.process;
            expect(process).toBe(processManager);
            const outcomes: string[] = [];
            const record = (status: string) => outcomes.push(status + " " + process.getActiveStage().getName());

            process.moveNext(record);
            expect(outcomes).toEqual(["success Finish"]);
            expect(stage1.getStatus()).toBe("inactive");
            expect(stage2.getStatus()).toBe("active");
            process.moveNext();
            expect(process.getActiveStage()).toBe(last);
            process.moveNext(record);
            expect(outcomes).toEqual(["success Finish", "end Close"]);
            expect(process.getActiveStage()).toBe(last);
        });

        it("leaves a path with no active stage unchanged", () => {
            process1.stages = new ItemCollectionMock([stage2]);
            const callback = jest.fn();
            processManager.moveNext(callback);
            expect(callback).toHaveBeenCalledWith("invalid");
            expect(stage2.getStatus()).toBe("inactive");
            expect(processManager.getActiveStage()).toBeUndefined();
        });

        it("allows a spy on a blank form and isolates it from the next form", () => {
            XrmMockGenerator.initialise();
            const process = XrmMockGenerator.getFormContext().data.process;
            const callback = jest.fn();
            jest.spyOn(process, "moveNext").mockImplementation(done => done("stageGate"));
            process.moveNext(callback);
            expect(callback).toHaveBeenLastCalledWith("stageGate");

            XrmMockGenerator.initialise();
            const fresh = XrmMockGenerator.getFormContext().data.process;
            fresh.moveNext(callback);
            expect(callback).toHaveBeenLastCalledWith("invalid");
            expect(fresh.getActiveStage()).toBeUndefined();
        });
    });
});

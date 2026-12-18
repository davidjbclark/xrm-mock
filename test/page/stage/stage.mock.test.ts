/**
 * @jest-environment jsdom
 */

import { StageMock } from "../../../src/xrm-mock/processflow/stage/stage.mock";
import { StepMock } from "../../../src/xrm-mock/processflow/step/step.mock";

describe("Xrm.Page.Stage Mock", () => {
    let stage: StageMock;

    beforeEach(() => {
        stage = new StageMock("5555", "Sales Pipeline", "active", 1);
    });

    it("should instantiate", () => {
        expect(stage).toBeDefined();
    });

    it("should have an id of 5555", () => {
        expect(stage.getId()).toBe("5555");
    });

    it("should have a category object", () => {
        expect(typeof stage.getCategory).toBe("function");
        expect(typeof stage.getCategory().getValue).toBe("function");
    });

    it("should be called Sales Pipeline", () => {
        expect(stage.getName()).toBe("Sales Pipeline");
    });

    it("should be active", () => {
        expect(stage.getStatus()).toBe("active");
    });

    it("supports empty step collections", () => {
        expect(stage.getSteps().getLength()).toBe(0);
        expect(stage.getSteps().get(0)).toBeNull();
    });

    it("keeps the original step array and Xrm collection in sync", () => {
        const name = new StepMock("Name", "name", true);
        const phone = new StepMock("Phone", "telephone1", false);
        const steps = [name];
        stage = new StageMock("1", "Qualify", "active", undefined, steps);

        const collection = stage.getSteps();
        expect(collection).toBe(steps);
        expect(Object.keys(collection)).toEqual(["0"]);
        steps.push(phone);
        expect(collection.getLength()).toBe(2);
        expect(collection.get("Phone")).toBe(phone);
        expect(collection.get((step) => step.isRequired())).toEqual([name]);
        expect(collection.map((step) => step.getName())).toEqual(["Name", "Phone"]);
        expect(stage.getSteps()).toBe(collection);
    });
});

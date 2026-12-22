import { XrmMockGenerator } from "../../src";

describe("Choice columns", () => {
    const options = [
        { text: "Email", value: 0 },
        { text: "Phone", value: 1 },
        { text: "Post", value: 2 },
    ];

    beforeEach(() => {
        XrmMockGenerator.initialise();
    });

    it("returns null text for an initially empty single choice", () => {
        const choice = XrmMockGenerator.Attribute.createOptionSet("preferred", undefined, options);
        expect(choice.getText()).toBeNull();
        expect(choice.getOptions()).toEqual(options);
    });

    it("returns null text for an empty single choice after clearing zero and allows re-selection", () => {
        const choice = XrmMockGenerator.Attribute.createOptionSet("preferred", 1, options);
        choice.setValue(0);
        expect(choice.getText()).toBe("Email");
        choice.setValue(null);
        expect(choice.getText()).toBeNull();
        choice.setValue(1);
        expect(choice.getText()).toBe("Phone");
        expect(choice.getOptions()).toEqual(options);
    });
});

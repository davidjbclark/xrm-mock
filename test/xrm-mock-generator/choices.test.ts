import { XrmMockGenerator } from "../../src/xrm-mock-generator";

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

    it("binds a multi-select control to the column and resolves options in selection order", () => {
        const choices = XrmMockGenerator.Attribute.createMultiSelectOptionSet("channels", [2, 0], options);
        const form = XrmMockGenerator.getFormContext();
        const control = form.getControl<Xrm.Controls.MultiSelectOptionSetControl>("channels");
        expect(form.getAttribute("channels")).toBe(choices);
        expect(Xrm.Page.getControl("channels")).toBe(control);
        expect(choices.getAttributeType()).toBe("multiselectoptionset");
        expect(control.getControlType()).toBe("multiselectoptionset");
        expect(choices.controls.get(0)).toBe(control);
        expect(control.getAttribute()).toBe(choices);

        control.removeOption(99);
        expect(control.getOptions()).toEqual(options);
        expect(choices.getOptions()).toEqual(options);
        expect(choices.getOption(0)).toEqual(options[0]);
        expect(choices.getOption("Phone")).toEqual(options[1]);
        expect(choices.getInitialValue()).toEqual([2, 0]);
        expect(choices.getValue()).toEqual([2, 0]);
        expect(choices.getSelectedOption()).toEqual([options[2], options[0]]);
        choices.setValue([1]);
        expect(choices.getSelectedOption()).toEqual([options[1]]);
        expect(choices.getText()).toEqual(["Phone"]);
        expect(choices.getInitialValue()).toEqual([2, 0]);
    });

    it("tracks multi-select edits by value and restores saved numbers without changing earlier arrays", async () => {
        const data = XrmMockGenerator.getData();
        const input = [0, 1];
        const choices = XrmMockGenerator.Attribute.createMultiSelectOptionSet("channels", input, options);
        const original = choices.getValue();
        const selected = choices.getSelectedOption();
        choices.setValue([0, 1]);
        expect(data.getIsDirty()).toBe(false);
        input[1] = 2;
        choices.setValue(input);
        expect(choices.getIsDirty()).toBe(true);
        expect(data.getIsDirty()).toBe(true);
        await data.save();
        expect(data.getIsDirty()).toBe(false);
        choices.setValue([]);
        expect(choices.getIsDirty()).toBe(true);
        await data.refresh(false);
        expect(choices.getValue()).toEqual([0, 2]);
        expect(choices.getText()).toEqual(["Email", "Post"]);
        expect(choices.getIsDirty()).toBe(false);
        expect(original).toEqual([0, 1]);
        expect(choices.getInitialValue()).toEqual([0, 1]);
        expect(selected).toEqual([options[0], options[1]]);
    });

    it("saves an empty multi-select selection and accepts a subsequent server selection", async () => {
        const data = XrmMockGenerator.getData();
        const choices = XrmMockGenerator.Attribute.createMultiSelectOptionSet("channels", [1], options);
        const onChange = jest.fn();
        choices.addOnChange(onChange);
        choices.setValue([]);
        await data.save();
        choices.setValue([2]);
        await data.refresh(false);
        expect(choices.getValue()).toEqual([]);
        expect(choices.getSelectedOption()).toEqual([]);
        expect(choices.getText()).toBeNull();
        choices.setValue(null);
        expect(choices.getValue()).toBeNull();
        expect(data.getIsDirty()).toBe(false);
        expect(onChange).not.toHaveBeenCalled();

        const server = [1, 2];
        data.responses.refresh.resolvesOnce({ channels: server });
        await data.refresh(false);
        server[0] = 0;
        expect(choices.getValue()).toEqual([1, 2]);
        expect(choices.getIsDirty()).toBe(false);
        expect(onChange).toHaveBeenCalledTimes(1);
    });

    it("rejects an empty required selection and saves zero through either bound control", async () => {
        const data = XrmMockGenerator.getData();
        const choices = XrmMockGenerator.Attribute.createMultiSelectOptionSet(
            { name: "channels", options, value: [1], requiredLevel: "required" },
            [{ name: "channels" }, { name: "header_channels" }],
        );
        const header = choices.controls.get("header_channels");
        header.getAttribute().setValue([]);
        await expect(data.save()).rejects.toThrow(/invalid/i);
        expect(choices.getIsDirty()).toBe(true);
        choices.controls.get("channels").getAttribute().setValue([0]);
        await data.save();
        expect(header.getAttribute().getText()).toEqual(["Email"]);
        expect(data.getIsDirty()).toBe(false);
    });

    it("submits an empty element for a cleared selection and retains pending edits", () => {
        const data = XrmMockGenerator.getData();
        const choices = XrmMockGenerator.Attribute.createMultiSelectOptionSet("channels", [0, 1]);
        choices.setValue([]);
        expect(data.entity.getDataXml()).toContain("<channels />");
        expect(choices.getIsDirty()).toBe(true);
    });
});

import { XrmMockGenerator } from "../../src/xrm-mock-generator";
import * as Mocks from "../../src/xrm-mock";

describe("attribute control factory wiring", () => {
    beforeEach(() => { XrmMockGenerator.initialise(); });

    const cases = [
        { name: "boolean", create: () => XrmMockGenerator.Attribute.createBoolean({ name: "field" }, [{}, {}, {}]), control: Mocks.BooleanControlMock },
        { name: "date", create: () => XrmMockGenerator.Attribute.createDate({ name: "field" }, [{}, {}, {}]), control: Mocks.DateControlMock },
        { name: "lookup", create: () => XrmMockGenerator.Attribute.createLookup({ name: "field" }, [{}, {}, {}]), control: Mocks.LookupControlMock },
        { name: "number", create: () => XrmMockGenerator.Attribute.createNumber({ name: "field" }, [{}, {}, {}]), control: Mocks.NumberControlMock },
        { name: "option set", create: () => XrmMockGenerator.Attribute.createOptionSet({ name: "field" }, [{}, {}, {}]), control: Mocks.OptionSetControlMock },
        { name: "multi-select", create: () => XrmMockGenerator.Attribute.createMultiSelectOptionSet({ name: "field" }, [{}, {}, {}]), control: Mocks.MultiSelectOptionSetControlMock },
        { name: "string", create: () => XrmMockGenerator.Attribute.createString({ name: "field" }, [{}, {}, {}]), control: Mocks.StringControlMock },
    ];

    it.each(cases)("connects $name controls with distinct default names to their original attribute", ({ create, control }) => {
        const attribute: Xrm.Attributes.Attribute = create();
        const controls = attribute.controls.get();
        expect(controls.map(item => item.getName())).toEqual(["field", "field1", "field2"]);
        for (const item of controls) {
            expect(item).toBeInstanceOf(control);
            expect(item.getAttribute()).toBe(attribute);
            expect(Xrm.Page.getControl(item.getName())).toBe(item);
        }
        expect(Xrm.Page.getAttribute("field")).toBe(attribute);
    });

    it("keeps components without control fixtures free of generated controls", () => {
        const attribute = XrmMockGenerator.Attribute.createString({ name: "field" });
        expect(attribute.controls.get()).toEqual([]);
        expect(Xrm.Page.getControl()).toEqual([]);
        expect(Xrm.Page.getAttribute("field")).toBe(attribute);
    });

    it("rejects an explicit duplicate control name after preserving earlier registrations", () => {
        expect(() => XrmMockGenerator.Attribute.createString({ name: "field" }, [
            { name: "header_field", label: "First" }, { name: "header_field", label: "Second" },
        ])).toThrow("Name header_field has already been defined for a control for attribute field");
        const attribute = Xrm.Page.getAttribute("field");
        const control = Xrm.Page.getControl<Mocks.StringControlMock>("header_field");
        expect(control.getAttribute()).toBe(attribute);
        expect(control.getLabel()).toBe("First");
        expect(attribute.controls.get()).toEqual([control]);
        expect(Xrm.Page.getControl()).toEqual([control]);
    });

    it("preserves supplied names, labels, visibility and mutation of control fixtures", () => {
        const fixture: Mocks.IAttStringControlComponents & { attribute?: Mocks.StringAttributeMock } = {
            name: "header_field", label: "Header", visible: false, disabled: true,
        };
        const attribute = XrmMockGenerator.Attribute.createString({ name: "field" }, fixture);
        const control = attribute.controls.get(0);
        expect(fixture.attribute).toBe(attribute);
        expect(control.getName()).toBe("header_field");
        expect(control.getLabel()).toBe("Header");
        expect(control.getVisible()).toBe(false);
        expect(control.getDisabled()).toBe(true);
    });
});

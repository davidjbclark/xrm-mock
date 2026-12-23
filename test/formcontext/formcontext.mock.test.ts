import { DataMock, EntityMock, FormContextMock, ItemCollectionMock, PageMock,
    StringAttributeMock, StringControlMock, UiMock } from "../../src/xrm-mock";
import { XrmMockGenerator } from "../../src/xrm-mock-generator";

describe.each(["formContext", "Xrm.Page"])("%s", (api) => {
    let lastName: StringAttributeMock;
    let formContext: Xrm.FormContext;

    beforeEach(() => {
        XrmMockGenerator.initialise();
        const firstName = StringAttributeMock.create("firstname", "Joe");
        lastName = StringAttributeMock.create("lastname", "Bloggs");
        const attributes = new ItemCollectionMock([firstName, StringAttributeMock.create("description"), lastName]);
        const controls = [lastName, firstName].map((attribute) =>
            new StringControlMock({ attribute, name: attribute.getName() }));
        const form = new FormContextMock(
            new DataMock(new EntityMock({ attributes })),
            new UiMock({ controls: new ItemCollectionMock(controls) }),
        );
        formContext = api === "Xrm.Page" ? new PageMock(null, form) : form;
    });

    it("should exist", () => {
        expect(formContext).toBeDefined();
    });

    describe("getAttribute", () => {
        it.each([undefined, null, "", false, {}, []])("rejects an explicit invalid attribute argument %p", (argument) => {
            expect(() => formContext.getAttribute(argument as string))
                .toThrow(`Collection.Get called with unknown parameter type: ${typeof argument}`);
            expect(formContext.getAttribute().map(attribute => attribute.getName()))
                .toEqual(["firstname", "description", "lastname"]);
        });

        it("passes the original items and indices to attribute predicates", () => {
            const predicate = jest.fn((attribute: Xrm.Attributes.Attribute, index: number) => index === 2);
            expect(formContext.getAttribute(predicate)).toEqual([lastName]);
            expect(predicate.mock.calls.map(([attribute, index]) => [attribute.getName(), index]))
                .toEqual([["firstname", 0], ["description", 1], ["lastname", 2]]);
        });
        it("should exist", () => {
            expect(formContext.getAttribute).toBeDefined();
        });

        it("should get all", () => {
            expect(formContext.getAttribute().length).toBe(3);
        });

        it("by string should return Bloggs for lastname", () => {
            expect(formContext.getAttribute("lastname")).toBe(lastName);
        });

        it("by index should return Bloggs for 2", () => {
            expect(formContext.getAttribute(2)).toBe(lastName);
        });

        it("should get attribute and value in one line", () => {
            expect(formContext.getAttribute("firstname").getValue()).toBe("Joe");
        });

        it("should return null if the attribute doesn't exist", () => {
            expect(formContext.getAttribute("doesntexist")).toBeNull();
        });

        it("returns null for an out-of-range attribute index", () => {
            expect(formContext.getAttribute(-1)).toBeNull();
            expect(formContext.getAttribute(3)).toBeNull();
        });

        it("by delegate", () => {
            expect(formContext.getAttribute((a) => a.getAttributeType() === "string").length).toBe(3);
            expect(formContext.getAttribute((a) => a.getName() === "firstname").length).toBe(1);
            expect(formContext.getAttribute((a) => a.getName() === "notExist").length).toBe(0);
        });

        it("should throw error", () => {
            expect(() => { formContext.getAttribute([] as any); }).toThrow();
        });
    });

    describe("getControl", () => {
        it.each([undefined, null])("returns all controls for explicit %p", (argument) => {
            expect(formContext.getControl(argument)).toBe(formContext.getControl());
        });

        it("treats an empty control name as a missing lookup", () => {
            expect(formContext.getControl("")).toBeNull();
        });

        it.each([false, {}, []])("rejects an invalid control argument %p", (argument) => {
            expect(() => formContext.getControl(argument as string))
                .toThrow(`Collection.Get called with unknown parameter type: ${typeof argument}`);
            expect(formContext.getControl().map(control => control.getName())).toEqual(["lastname", "firstname"]);
        });

        it("passes original controls and indices to predicates", () => {
            const predicate = jest.fn((control: Xrm.Controls.Control, index: number) => index === 1);
            expect(formContext.getControl(predicate)).toEqual([formContext.getControl("firstname")]);
            expect(predicate.mock.calls.map(([control, index]) => [control.getName(), index]))
                .toEqual([["lastname", 0], ["firstname", 1]]);
        });
        it("passes the owning form to OnOutputChange on a supplied control", () => {
            const control = formContext.getControl<StringControlMock>("firstname");
            let sourceForm: Xrm.FormContext;
            control.addOnOutputChange(context => { sourceForm = context.getFormContext(); });

            control.fireOnOutputChange();

            expect(sourceForm.data).toBe(formContext.data);
            expect(sourceForm.ui).toBe(formContext.ui);
        });

        it("should exist", () => {
            expect(formContext.getControl).toBeDefined();
        });

        it("should get all", () => {
            expect(formContext.getControl().length).toBe(2);
        });

        it("should get by index", () => {
            expect(formContext.getControl(0)).toBe(formContext.getControl("lastname"));
        });

        it("returns null for missing control names and out-of-range indices", () => {
            expect(formContext.getControl("doesntexist")).toBeNull();
            expect(formContext.getControl(-1)).toBeNull();
            expect(formContext.getControl(2)).toBeNull();
        });

        it("should return Bloggs for the control's bound attribute value", () => {
            expect(formContext.getControl<StringControlMock>("lastname").getAttribute().getValue()).toBe("Bloggs");
        });

        it("by delegate", () => {
            expect(formContext.getControl((c) => c.getControlType() === "standard").length).toBe(2);
            expect(formContext.getControl((c) => c.getName() === "firstname").length).toBe(1);
            expect(formContext.getControl((c) => c.getName() === "notExist").length).toBe(0);
        });

        it("should throw error", () => {
            expect(() => { formContext.getControl([] as any); }).toThrow();
        });
    });
});

describe("legacy page identity", () => {
    beforeEach(() => { XrmMockGenerator.initialise(); });

    it("shares data and UI with the form and retains its supplied context", () => {
        const form = XrmMockGenerator.getFormContext();
        const context = XrmMockGenerator.getEventContext().getContext();
        const page = new PageMock(context, form);
        const attribute = XrmMockGenerator.Attribute.createString("shared", "original");
        expect(page.context).toBe(context);
        expect(page.data).toBe(form.data);
        expect(page.ui).toBe(form.ui);
        expect(page.getAttribute("shared")).toBe(attribute);
        page.getAttribute<StringAttributeMock>("shared")!.setValue("updated");
        expect(form.getAttribute("shared")!.getValue()).toBe("updated");
        expect(page.getControl("shared")).toBe(form.getControl("shared"));
    });
});

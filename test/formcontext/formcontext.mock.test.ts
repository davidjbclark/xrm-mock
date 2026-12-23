import { DataMock, EntityMock, FormContextMock, ItemCollectionMock, PageMock,
    StringAttributeMock, StringControlMock, UiMock } from "../../src/xrm-mock";

describe.each(["formContext", "Xrm.Page"])("%s", (api) => {
    let lastName: StringAttributeMock;
    let formContext: Xrm.FormContext;

    beforeEach(() => {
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

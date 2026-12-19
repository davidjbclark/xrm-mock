import { OptionSetControlMock, StringControlMock } from "../../src/xrm-mock";
import { XrmMockGenerator } from "../../src/xrm-mock-generator/index";

describe("XrmMockGenerator.Control", () => {
  beforeEach(() => {
    XrmMockGenerator.initialise();
  });

  describe("OnOutputChange", () => {
    let control: StringControlMock;

    beforeEach(() => {
      XrmMockGenerator.Attribute.createString("name");
      control = XrmMockGenerator.getFormContext().getControl<StringControlMock>("name");
    });

    it("calls listeners in order with the control and its form", () => {
      const form = XrmMockGenerator.getFormContext();
      const calls: string[] = [];
      control.addOnOutputChange(context => {
        expect(context.getEventSource()).toBe(control);
        expect(context.getFormContext()).toBe(form);
        calls.push("first");
      });
      control.addOnOutputChange(() => { calls.push("second"); });

      control.fireOnOutputChange();

      expect(calls).toEqual(["first", "second"]);
    });

    it("reports zero-based handler depth for each output change", () => {
      const depths: number[] = [];
      control.addOnOutputChange(context => { depths.push(context.getDepth()); });
      control.addOnOutputChange(context => { depths.push(context.getDepth()); });

      control.fireOnOutputChange();
      control.fireOnOutputChange();

      expect(depths).toEqual([0, 1, 0, 1]);
    });

    it("shares variables between listeners only for the current output change", () => {
      const values: string[] = [];
      control.addOnOutputChange(context => {
        values.push(context.getSharedVariable("status"));
        context.setSharedVariable("status", "checked");
      });
      control.addOnOutputChange(context => { values.push(context.getSharedVariable("status")); });

      control.fireOnOutputChange();
      control.fireOnOutputChange();

      expect(values).toEqual([undefined, "checked", undefined, "checked"]);
    });

    it("keeps the owning form after another form is initialised", () => {
      const form = XrmMockGenerator.getFormContext();
      let sourceForm: Xrm.FormContext;
      control.addOnOutputChange(context => { sourceForm = context.getFormContext(); });

      XrmMockGenerator.initialise();
      control.fireOnOutputChange();

      expect(sourceForm).toBe(form);
    });

    it("removes only the specified listener when names match", () => {
      const calls: string[] = [];
      const first = function onOutputChange() { calls.push("first"); };
      const second = function onOutputChange() { calls.push("second"); };
      control.addOnOutputChange(first);
      control.addOnOutputChange(second);

      control.removeOnOutputChange(second);
      control.fireOnOutputChange();

      expect(calls).toEqual(["first"]);
    });

    it("keeps other listeners when removing an unknown or already removed handler", () => {
      const removed = jest.fn();
      const retained = jest.fn();
      control.addOnOutputChange(removed);
      control.addOnOutputChange(retained);

      control.removeOnOutputChange(removed);
      control.removeOnOutputChange(removed);
      control.removeOnOutputChange(() => {});
      control.fireOnOutputChange();

      expect(removed).not.toHaveBeenCalled();
      expect(retained).toHaveBeenCalledTimes(1);
    });
  });

  describe("removeOption", () => {
    const small = { value: 1, text: "Small" };
    const medium = { value: 2, text: "Medium" };
    const large = { value: 3, text: "Large" };

    it("keeps both lists and the selection when the value is unknown", () => {
      const field = XrmMockGenerator.Attribute.createOptionSet("size", 1, [small, medium]);
      const control = XrmMockGenerator.getFormContext().getControl<OptionSetControlMock>("size");

      control.removeOption(99);

      expect(control.getOptions()).toEqual([small, medium]);
      expect(field.getOptions()).toEqual([small, medium]);
      expect(field.getValue()).toBe(1);
      expect(field.getSelectedOption()).toEqual(small);
    });

    it("removes a matching option from both lists only once", () => {
      const field = XrmMockGenerator.Attribute.createOptionSet("size", 1, [small, medium, large]);
      const control = XrmMockGenerator.getFormContext().getControl<OptionSetControlMock>("size");

      control.removeOption(2);
      expect(control.getOptions()).toEqual([small, large]);
      expect(field.getOptions()).toEqual([small, large]);

      control.removeOption(2);
      expect(control.getOptions()).toEqual([small, large]);
      expect(field.getOptions()).toEqual([small, large]);
      expect(field.getValue()).toBe(1);
      expect(field.getSelectedOption()).toEqual(small);
    });

    it.each([
      { value: 2, controlOptions: [small], attributeOptions: [small, large] },
      { value: 3, controlOptions: [medium, small], attributeOptions: [small] },
    ])("removes $value only from the list that contains it", ({ value, controlOptions, attributeOptions }) => {
      const field = XrmMockGenerator.Attribute.createOptionSet(
        { name: "size", value: 1, options: [small, large] },
        { options: [medium, small] },
      );
      const control = XrmMockGenerator.getFormContext().getControl<OptionSetControlMock>("size");

      control.removeOption(value);

      expect(control.getOptions()).toEqual(controlOptions);
      expect(field.getOptions()).toEqual(attributeOptions);
      expect(field.getValue()).toBe(1);
      expect(field.getSelectedOption()).toEqual(small);
    });
  });

  it("should create a grid control", () => {
    const contactsGrid = XrmMockGenerator.Control.createGrid("contacts");
    XrmMockGenerator.Control.createGrid({
        entityName: "account",
        name: "accounts",
    });
    expect(contactsGrid.getControlType()).toBe("subgrid");
    expect(Xrm.Page.getControl<Xrm.Controls.GridControl>("accounts").getEntityName()).toBe("account");
    expect(contactsGrid.getVisible()).toBe(true);
    contactsGrid.setVisible(false);
    expect(contactsGrid.getVisible()).toBe(false);
  });
});

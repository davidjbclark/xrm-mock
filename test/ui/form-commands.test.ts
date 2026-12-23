import { FormItemMock, FormSelectorMock, ItemCollectionMock, NavigationItemMock, UiMock, XrmMockGenerator } from "../../src";

describe("form selection and UI commands", () => {
    beforeEach(() => { XrmMockGenerator.initialise(); });

    it("returns null for the generated single form without losing its Create type", () => {
        const ui = XrmMockGenerator.getFormContext().ui;
        expect(ui.formSelector.getCurrentItem()).toBeNull();
        expect(ui.getFormType()).toBe(1);
        expect(Xrm.Page.ui).toBe(ui);
    });

    it("returns null for an empty selector and a usable fallback form type", () => {
        const formSelector = new FormSelectorMock(new ItemCollectionMock<FormItemMock>([]));
        expect(formSelector.getCurrentItem()).toBeNull();
        expect(new UiMock({ formSelector }).getFormType()).toBe(0);
        expect(new UiMock({}).getFormType()).toBe(0);
    });

    it("retains the only form's type while its selector returns null", () => {
        const only = new FormItemMock({ id: "only", label: "Only", formType: 2, currentItem: true });
        const formSelector = new FormSelectorMock(new ItemCollectionMock([only]));
        const ui = new UiMock({ formSelector });
        expect(formSelector.getCurrentItem()).toBeNull();
        expect(ui.getFormType()).toBe(2);
        only.setVisible(false);
        expect(ui.getFormType()).toBe(2);
        expect(only.getVisible()).toBe(false);
    });

    it("selects the flagged form among multiple forms independently of visibility", () => {
        const first = new FormItemMock({ id: "first", label: "First", formType: 1 });
        const second = new FormItemMock({ id: "second", label: "Second", formType: 2, currentItem: true });
        const formSelector = new FormSelectorMock(new ItemCollectionMock([first, second]));
        const ui = new UiMock({ formSelector });
        second.setVisible(false);
        expect(formSelector.getCurrentItem()).toBe(second);
        expect(ui.getFormType()).toBe(2);
        second.currentItem = false;
        expect(formSelector.getCurrentItem()).toBeNull();
        expect(ui.getFormType()).toBe(0);
    });

    it("records form item navigation without changing selection or visibility", () => {
        const first = new FormItemMock({ id: "first", label: "First", currentItem: true });
        const second = new FormItemMock({ id: "second", label: "Second" });
        const selector = new FormSelectorMock(new ItemCollectionMock([first, second]));
        second.setVisible(false);
        second.navigate();
        second.navigate();
        expect(second).toHaveProperty("navigateCalls", 2);
        expect(first).toHaveProperty("navigateCalls", 0);
        expect(selector.getCurrentItem()).toBe(first);
        expect(second.getVisible()).toBe(false);
    });

    it("provides independent empty navigation collections and preserves an injected object", () => {
        const original = XrmMockGenerator.getFormContext().ui;
        expect(original.navigation.items.get()).toEqual([]);
        expect(new UiMock({}).navigation.items.getLength()).toBe(0);
        const focus = jest.fn();
        let visible = true;
        let label = "Related";
        const item = new NavigationItemMock("related", {
            getVisible: () => visible, setVisible: value => { visible = value; },
            getLabel: () => label, setLabel: value => { label = value; },
        }, { setFocus: focus });
        const navigation = { items: new ItemCollectionMock<Xrm.Controls.NavigationItem>([item]) };
        XrmMockGenerator.initialise({ ui: { navigation } });
        expect(Xrm.Page.ui.navigation).toBe(navigation);
        expect(Xrm.Page.ui.navigation).not.toBe(original.navigation);
        const related = Xrm.Page.ui.navigation.items.get("related");
        expect(related).toBe(item);
        related.setVisible(false);
        related.setLabel("Details");
        related.setFocus();
        expect(related.getVisible()).toBe(false);
        expect(related.getLabel()).toBe("Details");
        expect(focus).toHaveBeenCalledTimes(1);
        expect(original.navigation.items.getLength()).toBe(0);
    });

    it("records UI commands with exact ribbon inputs on the original form only", () => {
        const original = XrmMockGenerator.getFormContext().ui;
        Xrm.Page.ui.close();
        original.close();
        original.refreshRibbon();
        original.refreshRibbon(false);
        original.refreshRibbon(true);
        original.setFormEntityName("Account");
        original.setFormEntityName("");
        expect(original).toMatchObject({ closeCalls: 2, refreshRibbonCalls: [undefined, false, true], formEntityName: "" });
        expect(original.getFormType()).toBe(1);
        expect(Xrm.Page.data.entity.getIsDirty()).toBe(false);
        XrmMockGenerator.initialise();
        expect(Xrm.Page.ui).toMatchObject({ closeCalls: 0, refreshRibbonCalls: [], formEntityName: "" });
        original.setFormEntityName("Retained");
        expect(original).toHaveProperty("formEntityName", "Retained");
        expect(Xrm.Page.ui).toHaveProperty("formEntityName", "");
    });

    it("records each ribbon input without requiring a preceding close", () => {
        const ui = XrmMockGenerator.getFormContext().ui;
        ui.refreshRibbon();
        ui.refreshRibbon(false);
        ui.refreshRibbon(true);
        expect(ui).toHaveProperty("refreshRibbonCalls", [undefined, false, true]);
    });

    it("exposes the latest custom form entity label", () => {
        const ui = XrmMockGenerator.getFormContext().ui;
        ui.setFormEntityName("Customer");
        expect(ui).toHaveProperty("formEntityName", "Customer");
        ui.setFormEntityName("");
        expect(ui).toHaveProperty("formEntityName", "");
    });

    it("returns a seeded viewport width independently of its height", () => {
        const components = { controls: new ItemCollectionMock<Xrm.Controls.Control>([]), viewPortWidth: 0 };
        expect(new UiMock(components).getViewPortWidth()).toBe(0);
        expect(new UiMock({}).getViewPortWidth()).toBe(0);
    });

    it("returns seeded viewport dimensions including zero and an explicit form type fallback", () => {
        const components = { controls: new ItemCollectionMock<Xrm.Controls.Control>([]),
            viewPortHeight: 0, viewPortWidth: 1280, formType: 2 };
        const ui = new UiMock(components);
        expect(ui.getViewPortHeight()).toBe(0);
        expect(ui.getViewPortWidth()).toBe(1280);
        expect(ui.getFormType()).toBe(2);
        const generated = { ...components, viewPortHeight: 720 };
        XrmMockGenerator.initialise({ ui: generated });
        expect(Xrm.Page.ui.getViewPortHeight()).toBe(720);
        expect(Xrm.Page.ui.getViewPortWidth()).toBe(1280);
        expect(Xrm.Page.ui.getFormType()).toBe(2);
        expect(new UiMock({}).getViewPortHeight()).toBe(0);
        expect(new UiMock({}).getViewPortWidth()).toBe(0);
    });
});

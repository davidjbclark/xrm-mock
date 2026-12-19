import { FormItemMock, FormSelectorMock, ItemCollectionMock, UiMock } from "../../src/xrm-mock";
import { XrmMockGenerator } from "../../src/xrm-mock-generator";

describe("form visibility", () => {
    beforeEach(() => { XrmMockGenerator.initialise(); });

    it("hides one form item without changing the selected form", () => {
        const current = new FormItemMock({ id: "1", label: "Main", currentItem: true });
        const other = new FormItemMock({ id: "2", label: "Details" });
        const formSelector = new FormSelectorMock(new ItemCollectionMock([current, other]));
        XrmMockGenerator.initialise({ ui: new UiMock({ formSelector }) });
        const selector = XrmMockGenerator.getFormContext().ui.formSelector;

        expect(other.getVisible()).toBe(true);
        selector.items.get("2").setVisible(false);
        expect(other.getVisible()).toBe(false);
        expect(current.getVisible()).toBe(true);
        expect(selector.getCurrentItem()).toBe(current);
        other.setVisible(true);
        expect(other.getVisible()).toBe(true);
    });

    it("tracks each header setting independently across the form and legacy page", () => {
        const header = XrmMockGenerator.getFormContext().ui.headerSection;
        expect(header.getBodyVisible()).toBe(true);
        header.setBodyVisible(false);
        expect(Xrm.Page.ui.headerSection.getBodyVisible()).toBe(false);
        expect(header.getCommandBarVisible()).toBe(true);
        header.setCommandBarVisible(false);
        expect(header.getTabNavigatorVisible()).toBe(true);
        header.setTabNavigatorVisible(false);
        header.setBodyVisible(true);
        expect(header.getBodyVisible()).toBe(true);
        expect(header.getCommandBarVisible()).toBe(false);
        expect(header.getTabNavigatorVisible()).toBe(false);
        XrmMockGenerator.initialise();
        expect(Xrm.Page.ui.headerSection.getCommandBarVisible()).toBe(true);
        expect(Xrm.Page.ui.headerSection.getTabNavigatorVisible()).toBe(true);
    });

    it("keeps footer visibility local to the form", () => {
        const footer = XrmMockGenerator.getFormContext().ui.footerSection;
        expect(footer.getVisible()).toBe(true);
        footer.setVisible(false);
        expect(Xrm.Page.ui.footerSection.getVisible()).toBe(false);
        XrmMockGenerator.initialise();
        expect(Xrm.Page.ui.footerSection.getVisible()).toBe(true);
        expect(footer.getVisible()).toBe(false);
        footer.setVisible(true);
        expect(footer.getVisible()).toBe(true);
    });

    it("preserves a supplied section and fills in missing UI components", () => {
        const footerSection = { getVisible: () => false, setVisible: jest.fn() };
        XrmMockGenerator.initialise({ ui: { footerSection } });
        const ui = XrmMockGenerator.getFormContext().ui;
        expect(ui.footerSection).toBe(footerSection);
        expect(ui.headerSection.getBodyVisible()).toBe(true);
        expect(ui.formSelector.items.get(0).getVisible()).toBe(true);
    });
});

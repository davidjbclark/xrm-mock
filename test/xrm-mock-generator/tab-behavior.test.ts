import { XrmMockGenerator } from "../../src/xrm-mock-generator/index";
import { ItemCollectionMock, TabMock } from "../../src/xrm-mock/index";

describe("TabStateChange", () => {
    beforeEach(() => {
        XrmMockGenerator.initialise();
    });

    it("dispatches changed states in order on the original form after reinitialisation", () => {
        const form = XrmMockGenerator.getFormContext();
        const globalContext = XrmMockGenerator.context;
        const parentEvent = XrmMockGenerator.getEventContext();
        const generator = XrmMockGenerator.Tab;
        const tab = generator.createTab("details", "Details", true, "expanded");
        const states: Xrm.DisplayState[] = [];
        const calls: string[] = [];
        const contexts: Xrm.Events.EventContext[] = [];
        const removed = jest.fn();
        tab.addTabStateChange(context => {
            calls.push("first");
            states.push(tab.getDisplayState());
            expect(context.getFormContext()).toBe(form);
            expect(context.getContext()).toBe(globalContext);
            expect(context.getEventSource()).toBe(tab);
            expect(context.getSharedVariable("dispatch")).toBeUndefined();
            context.setSharedVariable("dispatch", "shared");
            contexts.push(context);
        });
        tab.addTabStateChange(removed);
        tab.addTabStateChange(context => {
            calls.push("last");
            expect(context.getSharedVariable("dispatch")).toBe("shared");
        });
        tab.removeTabStateChange(removed);
        tab.removeTabStateChange(removed);
        tab.removeTabStateChange(() => {});
        XrmMockGenerator.initialise();
        const laterTab = generator.createTab("later", "Later", true);
        const laterHandler = jest.fn();
        laterTab.addTabStateChange(laterHandler);

        tab.setDisplayState("expanded");
        tab.setDisplayState("collapsed");
        tab.setDisplayState("collapsed");
        tab.setDisplayState("expanded");
        laterTab.setDisplayState("collapsed");

        expect(calls).toEqual(["first", "last", "first", "last"]);
        expect(states).toEqual(["collapsed", "expanded"]);
        expect(contexts[0]).not.toBe(contexts[1]);
        expect(parentEvent.getSharedVariable("dispatch")).toBeUndefined();
        expect(removed).not.toHaveBeenCalled();
        expect(laterHandler).toHaveBeenCalledTimes(1);
        expect(laterHandler.mock.calls[0][0].getFormContext()).toBe(form);
    });

    it("binds seeded tabs and preserves their owner when the UI is reused", () => {
        const tab = new TabMock({ name: "seeded" });
        XrmMockGenerator.initialise({ ui: { tabs: new ItemCollectionMock([tab]) } });
        const original = XrmMockGenerator.getFormContext();
        const handler = jest.fn();
        tab.addTabStateChange(handler);
        XrmMockGenerator.initialise({ ui: { tabs: original.ui.tabs } });

        tab.setDisplayState("collapsed");

        expect(handler).toHaveBeenCalledTimes(1);
        expect(handler.mock.calls[0][0].getFormContext()).toBe(original);
        expect(handler.mock.calls[0][0].getEventSource()).toBe(tab);
    });
});

describe("Tab content", () => {
    beforeEach(() => {
        XrmMockGenerator.initialise();
    });

    it("keeps both content modes independent of display state and other tabs", () => {
        const tab = XrmMockGenerator.Tab.createTab("details", "Details", true);
        const seeded = new TabMock({ name: "seeded", contentType: "singleComponent" });
        const handler = jest.fn();
        tab.addTabStateChange(handler);

        expect(tab.getContentType()).toBe("cardSections");
        tab.setContentType("singleComponent");
        expect(tab.getDisplayState()).toBe("expanded");
        expect(handler).not.toHaveBeenCalled();
        tab.setDisplayState("collapsed");
        expect(tab.getContentType()).toBe("singleComponent");
        tab.setContentType("cardSections");
        expect(tab.getContentType()).toBe("cardSections");
        expect(tab.getDisplayState()).toBe("collapsed");
        expect(seeded.getContentType()).toBe("singleComponent");
        expect(seeded.getDisplayState()).toBe("expanded");
        expect(handler).toHaveBeenCalledTimes(1);
    });
});

describe("Tab visibility", () => {
    beforeEach(() => {
        XrmMockGenerator.initialise();
    });

    it("hides a tab when both sections are hidden and preserves explicit tab visibility", () => {
        const tab = XrmMockGenerator.Tab.createTab("details", "Details", true);
        const first = XrmMockGenerator.Section.createSection("first", "First", true, tab);
        const second = XrmMockGenerator.Section.createSection("second", "Second", true, tab);
        const handler = jest.fn();
        tab.addTabStateChange(handler);

        first.setVisible(false);
        expect(tab.getVisible()).toBe(true);
        expect(second.getVisible()).toBe(true);
        second.setVisible(false);
        expect(tab.getVisible()).toBe(false);
        tab.setVisible(true);
        expect(tab.getVisible()).toBe(false);
        second.setVisible(true);
        expect(tab.getVisible()).toBe(true);
        expect(first.getVisible()).toBe(false);
        tab.setVisible(false);
        expect(tab.getVisible()).toBe(false);
        expect(second.getVisible()).toBe(true);
        first.setVisible(true);
        expect(tab.getVisible()).toBe(false);
        tab.setVisible(true);
        expect(tab.getVisible()).toBe(true);
        expect(handler).not.toHaveBeenCalled();
    });

    it("uses configured visibility for an empty tab", () => {
        const tab = XrmMockGenerator.Tab.createTab("empty", "Empty", true);
        expect(tab.getVisible()).toBe(true);
        tab.setVisible(false);
        expect(tab.getVisible()).toBe(false);
        tab.setVisible(true);
        expect(tab.getVisible()).toBe(true);
    });

    it("reveals only the parent section when a hidden control is shown", () => {
        const tab = XrmMockGenerator.Tab.createTab("details", "Details", true);
        const first = XrmMockGenerator.Section.createSection("first", "First", false, tab);
        const sibling = XrmMockGenerator.Section.createSection("second", "Second", false, tab);
        const attribute = XrmMockGenerator.Attribute.createString("name", "Ada");
        const control = attribute.controls.get(0);
        control.parent = first;
        control.setVisible(false);
        expect(first.getVisible()).toBe(false);

        control.setVisible(true);

        expect(control.getVisible()).toBe(true);
        expect(first.getVisible()).toBe(true);
        expect(sibling.getVisible()).toBe(false);
        expect(tab.getVisible()).toBe(true);
        control.setVisible(false);
        expect(first.getVisible()).toBe(true);
        control.setVisible(true);
        expect(first.getVisible()).toBe(true);
    });

    it("toggles a parentless control without affecting unrelated sections", () => {
        const tab = XrmMockGenerator.Tab.createTab("details", "Details", true);
        const section = XrmMockGenerator.Section.createSection("hidden", "Hidden", false, tab);
        const control = XrmMockGenerator.Attribute.createString("name", "Ada").controls.get(0);
        expect(control.getParent()).toBeUndefined();
        control.setVisible(false);
        expect(control.getVisible()).toBe(false);
        control.setVisible(true);
        expect(control.getVisible()).toBe(true);
        expect(section.getVisible()).toBe(false);
    });
});

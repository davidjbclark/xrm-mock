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

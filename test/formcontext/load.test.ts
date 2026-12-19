import { FormContextMock, UiMock } from "../../src/xrm-mock";
import { XrmMockGenerator } from "../../src/xrm-mock-generator";

describe("FormContextMock.fireOnLoad", () => {
    let form: FormContextMock;
    let events: string[];

    beforeEach(() => {
        XrmMockGenerator.initialise();
        form = XrmMockGenerator.getFormContext();
        events = [];
    });

    afterEach(() => { jest.useRealTimers(); });

    it("runs only retained form handlers in registration order on the seeded form", async () => {
        const removed = jest.fn();
        const retained = jest.fn(() => { events.push("second"); });
        Xrm.Page.ui.addOnLoad((event: Xrm.Events.LoadEventContext) => {
            expect(event.getFormContext()).toBe(form);
            expect(event.getEventSource()).toBe(form.ui);
            expect(event.getContext()).toBe(XrmMockGenerator.context);
            expect(event.getEventArgs().getDataLoadState()).toBe(XrmEnum.FormDataLoadState.InitialLoad);
            events.push(event.getFormContext().getAttribute<Xrm.Attributes.StringAttribute>("name").getValue());
        });
        form.ui.addOnLoad(removed);
        form.ui.addOnLoad(retained);
        form.ui.removeOnLoad(removed);
        form.ui.removeOnLoad(removed);
        XrmMockGenerator.Attribute.createString("name", "Contoso");
        expect(events).toEqual([]);

        await form.fireOnLoad();

        expect(events).toEqual(["Contoso", "second"]);
        expect(retained).toHaveBeenCalledTimes(1);
        expect(removed).not.toHaveBeenCalled();
    });

    it("runs initial data OnLoad before Loaded on the owning form after reinitialisation", async () => {
        const originalContext = XrmMockGenerator.context;
        const removed = jest.fn();
        form.ui.addLoaded(removed);
        form.ui.removeLoaded(removed);
        form.ui.addOnLoad((event: Xrm.Events.LoadEventContext) => {
            expect(event.getFormContext()).toBe(form);
            expect(event.getEventSource()).toBe(form.ui);
            expect(event.getContext()).toBe(originalContext);
            events.push("form");
            event.getFormContext().data.addOnLoad(dataEvent => {
                expect(dataEvent.getFormContext()).toBe(form);
                expect(dataEvent.getEventSource()).toBe(form.data.entity);
                expect(dataEvent.getContext()).toBe(originalContext);
                events.push("data " + dataEvent.getEventArgs().getDataLoadState());
            });
        });
        form.ui.addLoaded((event: Xrm.Events.LoadEventContext) => {
            expect(event.getFormContext()).toBe(form);
            expect(event.getEventSource()).toBe(form.ui);
            expect(event.getContext()).toBe(originalContext);
            events.push("loaded");
        });

        XrmMockGenerator.initialise();
        const fresh = XrmMockGenerator.getFormContext();
        await form.fireOnLoad();
        expect(events).toEqual(["form", "data 1", "loaded"]);
        expect(removed).not.toHaveBeenCalled();

        await fresh.fireOnLoad();
        expect(events).toEqual(["form", "data 1", "loaded"]);
    });

    it("waits for async form OnLoad before data and handlers added during load", async () => {
        let finish: () => void;
        const pending = new Promise<void>(resolve => { finish = resolve; });
        form.ui.addOnLoad(async (event: Xrm.Events.LoadEventContextAsync) => {
            events.push("started");
            await pending;
            events.push("finished");
            event.getFormContext().ui.addLoaded(() => { events.push("loaded"); });
        });
        form.data.addOnLoad(() => { events.push("data"); });

        const loading = form.fireOnLoad();
        expect(events).toEqual(["started"]);
        finish();
        await loading;
        expect(events).toEqual(["started", "finished", "data", "loaded"]);
    });

    it("waits for initial data OnLoad to finish before Loaded", async () => {
        form.data.addOnLoad(async () => {
            await new Promise<void>(resolve => setImmediate(resolve));
            events.push("data");
        });
        form.ui.addLoaded(() => { events.push("loaded"); });

        await form.fireOnLoad();

        expect(events).toEqual(["data", "loaded"]);
    });

    it("handles a pending data rejection when another data handler throws", async () => {
        const failure = new Error("Invalid settings");
        form.data.addOnLoad(async () => {
            await new Promise<void>(resolve => setImmediate(resolve));
            throw new Error("Delayed failure");
        });
        form.data.addOnLoad(() => { throw failure; });
        form.ui.addLoaded(() => { events.push("loaded"); });

        await expect(form.fireOnLoad()).rejects.toBe(failure);
        await new Promise<void>(resolve => setImmediate(resolve));
        expect(events).toEqual([]);
    });

    it("rejects with the OnLoad error and skips later phases until the failing handler is removed", async () => {
        const error = new Error("Could not load settings");
        const onLoad = async () => { throw error; };
        form.ui.addOnLoad(onLoad);
        form.data.addOnLoad(() => { events.push("data"); });
        form.ui.addLoaded(() => { events.push("loaded"); });

        await expect(form.fireOnLoad()).rejects.toBe(error);
        expect(events).toEqual([]);

        form.ui.removeOnLoad(onLoad);
        await form.fireOnLoad();
        expect(events).toEqual(["data", "loaded"]);
    });

    it("lets an async OnLoad handler disable only its own ten-second timeout", async () => {
        jest.useFakeTimers();
        form.ui.addOnLoad(async (event: Xrm.Events.LoadEventContextAsync) => {
            event.getEventArgs().disableAsyncTimeout();
            await new Promise<void>(resolve => setTimeout(resolve, 11000));
            events.push("finished");
        });
        form.ui.addOnLoad(() => new Promise<void>(resolve => setTimeout(resolve, 11000)));
        form.ui.addLoaded(() => { events.push("loaded"); });

        const result = form.fireOnLoad().catch(error => error);
        await jest.advanceTimersByTimeAsync(21000);
        expect(await result).toEqual(new Error("OnLoad handler timed out after 10 seconds"));
        expect(events).toEqual(["finished"]);
    });

    it.each([
        ["save", ["save", "post", "data 2"]],
        ["refresh", ["data 3"]],
        ["refresh with save", ["save", "post", "data 3"]],
    ] as const)("emits one data event and no UI events on %s", async (operation, expected) => {
        const name = XrmMockGenerator.Attribute.createString("name", "Original");
        form.ui.addOnLoad(() => { events.push("form"); });
        form.ui.addLoaded(() => { events.push("loaded"); });
        form.data.entity.addOnSave(() => { events.push("save"); });
        form.data.entity.addOnPostSave(() => { events.push("post"); });
        form.data.addOnLoad(event => {
            expect(event.getFormContext()).toBe(form);
            expect(event.getEventSource()).toBe(form.data.entity);
            events.push("data " + event.getEventArgs().getDataLoadState());
        });
        await form.fireOnLoad();
        expect(events).toEqual(["form", "data 1", "loaded"]);
        events.length = 0;
        name.setValue("Edited");
        XrmMockGenerator.initialise();

        if (operation === "save") await form.data.save();
        else await form.data.refresh(operation === "refresh with save");

        expect(events).toEqual(expected);
    });

    it("keeps the original event context when a second form shares its data", async () => {
        const second = new FormContextMock(form.data, new UiMock({}));
        const owners: Xrm.FormContext[] = [];
        form.data.addOnLoad(event => { owners.push(event.getFormContext()); });

        await second.fireOnLoad();
        await form.fireOnLoad();

        expect(owners[0]).toBe(second);
        expect(owners[1]).toBe(form);
        expect(XrmMockGenerator.getEventContext().getFormContext()).toBe(form);
    });

    it("gives data OnLoad the owning form when constructed without the generator", async () => {
        await jest.isolateModulesAsync(async () => {
            const { FormContextMock } = await import("../../src/xrm-mock/formcontext/formcontext.mock");
            const { DataMock, EntityMock, UiMock } = await import("../../src/xrm-mock");
            const standalone = new FormContextMock(new DataMock(new EntityMock()), new UiMock({}));
            const onLoad = jest.fn();
            standalone.data.addOnLoad(onLoad);

            await standalone.fireOnLoad();

            expect(onLoad).toHaveBeenCalledTimes(1);
            expect(onLoad.mock.calls[0][0].getFormContext()).toBe(standalone);
        });
    });
});

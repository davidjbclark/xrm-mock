import { DataMock } from "../../src/xrm-mock";
import { XrmMockGenerator } from "../../src/xrm-mock-generator";

describe("formContext.data.refresh", () => {
    let data: DataMock;
    let name: Xrm.Attributes.StringAttribute;
    let events: string[];

    beforeEach(() => {
        XrmMockGenerator.initialise();
        data = XrmMockGenerator.getData();
        name = XrmMockGenerator.Attribute.createString("name", "Initial");
        events = [];
        data.entity.addOnSave(async () => { await Promise.resolve(); events.push("save"); });
        data.entity.addOnPostSave(() => { events.push("post"); });
        data.addOnLoad(context => { events.push("load " + context.getEventArgs().getDataLoadState()); });
    });

    it("reloads unsaved fields asynchronously and preserves the form and event source", async () => {
        let load: Xrm.Events.DataLoadEventContext;
        data.addOnLoad(context => { load = context; });
        name.setValue("Edited");
        const refreshed = data.refresh(false);
        expect(events).toEqual([]);
        await refreshed;
        expect(events).toEqual(["load 3"]);
        expect(load.getFormContext()).toBe(XrmMockGenerator.getFormContext());
        expect(load.getEventSource()).toBe(data.entity);
        expect(name.getValue()).toBe("Initial");
        expect(data.getIsDirty()).toBe(false);
    });

    it("saves only dirty forms before a refresh and fires one load per refresh", async () => {
        name.setValue("Saved");
        await data.refresh(true);
        await data.refresh(true);
        expect(events).toEqual(["save", "post", "load 3", "load 3"]);
        expect(name.getValue()).toBe("Saved");
    });

    it("distinguishes a save from a refresh and restores the last submitted values", async () => {
        const choice = XrmMockGenerator.Attribute.createOptionSet("level", 1, [
            { text: "One", value: 1 }, { text: "Two", value: 2 },
        ]);
        const unsent = XrmMockGenerator.Attribute.createString("draft", "Original");
        unsent.setSubmitMode("never");
        unsent.setValue("Draft");
        name.setValue("Saved");
        choice.setValue(2);
        await data.save();
        expect(unsent.getValue()).toBe("Original");
        name.setValue("Edited");
        choice.setValue(1);
        await data.refresh(false);
        expect(events).toEqual(["save", "post", "load 2", "load 3"]);
        expect(name.getValue()).toBe("Saved");
        expect(choice.getText()).toBe("Two");
    });

    it("cancels the refresh if the save is prevented", async () => {
        name.setValue("Edited");
        data.entity.addOnSave((context: Xrm.Events.SaveEventContext) => context.getEventArgs().preventDefault());
        await expect(data.refresh(true)).rejects.toThrow(/prevented/i);
        expect(events).toEqual(["save"]);
        expect(data.getIsDirty()).toBe(true);
    });

    it("does not remove unrelated OnLoad handlers", async () => {
        const removed = jest.fn();
        const retained = jest.fn();
        data.addOnLoad(removed);
        data.addOnLoad(retained);
        data.removeOnLoad(removed);
        data.removeOnLoad(removed);
        await data.refresh(false);
        expect(removed).not.toHaveBeenCalled();
        expect(retained).toHaveBeenCalledTimes(1);
    });

    it("can reject a refresh without losing edits or loading, then apply supplied server values", async () => {
        const error = new Error("Offline");
        data.responses.refresh.rejectsOnce(error).resolvesOnce({ name: "Server" });
        name.setValue("Local");
        await expect(data.refresh(false)).rejects.toBe(error);
        expect(events).toEqual([]);
        expect(name.getValue()).toBe("Local");
        expect(data.getIsDirty()).toBe(true);
        await data.refresh(false);
        expect(name.getValue()).toBe("Server");
        name.setValue("Local");
        await data.refresh(false);
        expect(name.getValue()).toBe("Server");
        expect(data.refreshCalls).toEqual([false, false, false]);
    });

    it("raises OnChange once for a changed server value before the refresh OnLoad", async () => {
        const form = XrmMockGenerator.getFormContext();
        const onChange = jest.fn((context: Xrm.Events.EventContext) => {
            events.push("change " + name.getValue());
            expect(context.getEventSource()).toBe(name);
            expect(context.getFormContext()).toBe(form);
        });
        name.addOnChange(onChange);
        data.responses.refresh.resolvesOnce({ name: "Server" }).resolvesOnce({ name: "Server" });
        await form.data.refresh(false);
        expect(events).toEqual(["change Server", "load 3"]);
        expect(name.getIsDirty()).toBe(false);
        await form.data.refresh(false);
        expect(events).toEqual(["change Server", "load 3", "load 3"]);

        name.setValue("Local");
        expect(onChange).toHaveBeenCalledTimes(1);
        name.fireOnChange();
        expect(onChange).toHaveBeenCalledTimes(2);
        name.setValue("Server");
        expect(data.getIsDirty()).toBe(false);
    });

    it("commits a response matching a local edit without raising OnChange", async () => {
        const onChange = jest.fn();
        name.addOnChange(onChange);
        name.setValue("Local");
        data.responses.refresh.resolvesOnce({ name: "Local" });
        await data.refresh(false);
        expect(onChange).not.toHaveBeenCalled();
        expect(data.getIsDirty()).toBe(false);
        name.setValue("Initial");
        expect(name.getIsDirty()).toBe(true);
    });

    it("applies the full response before handlers run and preserves their edits", async () => {
        const date = XrmMockGenerator.Attribute.createDate("birthday", new Date(0));
        const lookup = { id: "1", entityType: "account", name: "Contoso" };
        const parent = XrmMockGenerator.Attribute.createLookup("parent", lookup);
        const unchanged = jest.fn();
        date.addOnChange(unchanged);
        parent.addOnChange(unchanged);
        name.addOnChange(() => {
            expect(data.getIsDirty()).toBe(false);
            date.setValue(new Date(1000));
        });
        name.setValue("Local");
        data.responses.refresh.resolvesOnce({ name: null, birthday: new Date(0), parent: [{ ...lookup }] });
        await data.refresh(true);
        expect(events).toEqual(["save", "post", "load 3"]);
        expect(unchanged).not.toHaveBeenCalled();
        expect(name.getValue()).toBeNull();
        expect(date.getValue()).toEqual(new Date(1000));
        expect(data.getIsDirty()).toBe(true);
    });

    it("keeps a copy of saved date values", async () => {
        const date = XrmMockGenerator.Attribute.createDate("date", new Date(2020, 0, 1));
        date.getValue().setFullYear(2024);
        await data.refresh(false);
        expect(date.getValue().getFullYear()).toBe(2020);
    });

    it("restores an empty number field with a positive minimum", async () => {
        const amount = XrmMockGenerator.Attribute.createNumber({ name: "amount", min: 1 });
        amount.setValue(2);
        await data.refresh(false);
        expect(amount.getValue()).toBeNull();
        expect(amount.getIsDirty()).toBe(false);
        expect(() => amount.setValue(0)).toThrow(/below the min/);
    });
});

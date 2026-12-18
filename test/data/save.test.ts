import { XrmMockGenerator } from "../../src/xrm-mock-generator";

describe("formContext.data.save", () => {
    let data: Xrm.Data;
    let entity: Xrm.Entity;
    let name: Xrm.Attributes.StringAttribute;

    beforeEach(() => {
        XrmMockGenerator.initialise();
        data = XrmMockGenerator.getFormContext().data;
        entity = data.entity;
        name = XrmMockGenerator.Attribute.createString("name", "Before");
        name.setValue("After");
    });

    afterEach(() => { jest.useRealTimers(); });

    it("waits for every handler and uses the original form, mode and shared variables in PostSave", async () => {
        const form = XrmMockGenerator.getFormContext();
        const globalContext = XrmMockGenerator.context;
        const order: string[] = [];
        let release: () => void;
        const pending = new Promise<void>(resolve => { release = resolve; });
        let onSave: Xrm.Events.SaveEventContext;
        let postSave: Xrm.Events.PostSaveEventContext;
        entity.addOnSave(async (context: Xrm.Events.SaveEventContext) => {
            onSave = context;
            order.push("first");
            await pending;
            context.setSharedVariable("checked", true);
            order.push("finished");
        });
        entity.addOnSave(() => { order.push("second"); });
        entity.addOnPostSave(context => { postSave = context; order.push("post"); });

        expect(data.getIsDirty()).toBe(true);
        const saved = data.save({ saveMode: XrmEnum.SaveMode.SaveAndClose });
        expect(order).toEqual(["first", "second"]);
        XrmMockGenerator.initialise();
        release();
        expect(await saved).toBeUndefined();
        expect(order).toEqual(["first", "second", "finished", "post"]);
        expect(onSave.getEventArgs().getSaveMode()).toBe(2);
        expect(onSave.getEventSource()).toBe(entity);
        expect(postSave.getFormContext()).toBe(form);
        expect(postSave.getContext()).toBe(globalContext);
        expect(postSave.getEventSource()).toBe(entity);
        expect(postSave.getSharedVariable("checked")).toBe(true);
        expect(postSave.getEventArgs().getIsSaveSuccess()).toBe(true);
        expect(postSave.getEventArgs().getEntityReference()).toEqual(entity.getEntityReference());
        expect(data.getIsDirty()).toBe(false);
        expect(name.getIsDirty()).toBe(false);
    });

    it("runs later handlers after cancellation, skips PostSave and keeps edits", async () => {
        const post = jest.fn();
        const later = jest.fn();
        entity.addOnSave((context: Xrm.Events.SaveEventContext) => context.getEventArgs().preventDefault());
        entity.addOnSave((context: Xrm.Events.SaveEventContext) => { later(context.getEventArgs().isDefaultPrevented()); });
        entity.addOnPostSave(post);
        await expect(data.save()).rejects.toThrow(/prevented/i);
        expect(later).toHaveBeenCalledWith(true);
        expect(post).not.toHaveBeenCalled();
        expect(name.getIsDirty()).toBe(true);
    });

    it.each(["throw", "reject"])("honours preventDefaultOnError on %s", async kind => {
        const post = jest.fn();
        const error = new Error("Validation failed");
        entity.addOnSave((context: Xrm.Events.SaveEventContext) => {
            context.getEventArgs().preventDefaultOnError();
            if (kind === "throw") throw error;
            return Promise.reject(error);
        });
        entity.addOnPostSave(post);
        await expect(data.save()).rejects.toBe(error);
        expect(post).not.toHaveBeenCalled();
        expect(data.getIsDirty()).toBe(true);
    });

    it("continues on an unguarded rejection and only removes the specified handlers", async () => {
        const removed = jest.fn();
        const retained = jest.fn();
        const post = jest.fn();
        entity.addOnSave(removed);
        entity.addOnSave(retained);
        entity.addOnSave(async () => { throw new Error("Nonblocking"); });
        entity.addOnPostSave(removed);
        entity.addOnPostSave(post);
        entity.removeOnSave(removed);
        entity.removeOnSave(removed);
        entity.removeOnPostSave(removed);
        entity.removeOnPostSave(removed);
        await data.save();
        expect(removed).not.toHaveBeenCalled();
        expect(retained).toHaveBeenCalledTimes(1);
        expect(post).toHaveBeenCalledTimes(1);
    });

    it("times out a guarded handler after 10 seconds", async () => {
        jest.useFakeTimers();
        entity.addOnSave((context: Xrm.Events.SaveEventContext) => {
            context.getEventArgs().preventDefaultOnError();
            return new Promise<void>(() => {});
        });
        const failed = expect(data.save()).rejects.toThrow(/timed out/i);
        await jest.advanceTimersByTimeAsync(10000);
        await failed;
        expect(data.getIsDirty()).toBe(true);
    });

    it("allows a handler to disable its timeout without affecting other handlers", async () => {
        jest.useFakeTimers();
        const post = jest.fn();
        entity.addOnSave((context: Xrm.Events.SaveEventContextAsync) => {
            context.getEventArgs().disableAsyncTimeout();
            return new Promise<void>(resolve => setTimeout(resolve, 12000));
        });
        entity.addOnSave(() => new Promise<void>(() => {}));
        entity.addOnPostSave(post);
        const save = data.save();
        await jest.advanceTimersByTimeAsync(10000);
        expect(post).not.toHaveBeenCalled();
        await jest.advanceTimersByTimeAsync(2000);
        await save;
        expect(post).toHaveBeenCalledTimes(1);
        expect(jest.getTimerCount()).toBe(0);
    });

    it("reports a failed server save in PostSave and leaves the next attempt independent", async () => {
        const error = { errorCode: 403, message: "Access denied" };
        const outcomes: Xrm.Events.PostSaveEventArguments[] = [];
        const mock = XrmMockGenerator.getData();
        mock.responses.save.rejectsOnce(error);
        entity.addOnPostSave(context => { outcomes.push(context.getEventArgs()); });
        await expect(data.save()).rejects.toBe(error);
        expect(outcomes[0].getIsSaveSuccess()).toBe(false);
        expect(outcomes[0].getSaveErrorInfo()).toBe(error);
        expect(data.getIsDirty()).toBe(true);
        await data.save({ saveMode: 1 });
        expect(outcomes[1].getIsSaveSuccess()).toBe(true);
        expect(data.getIsDirty()).toBe(false);
        expect(mock.saveCalls).toEqual([undefined, { saveMode: 1 }]);
    });

    it("shares variables within a save without leaking them into the next save", async () => {
        const values: string[] = [];
        entity.addOnSave((context: Xrm.Events.SaveEventContext) => {
            values.push(context.getSharedVariable("status"));
            context.setSharedVariable("status", "checked");
        });
        entity.addOnPostSave(context => { values.push(context.getSharedVariable("status")); });
        await data.save();
        await data.save();
        expect(values).toEqual([undefined, "checked", undefined, "checked"]);
    });

    it("preserves synchronous legacy saves and save modes", () => {
        const order: number[] = [];
        entity.addOnSave((context: Xrm.Events.SaveEventContext) => { order.push(context.getEventArgs().getSaveMode()); });
        entity.addOnPostSave(() => { order.push(0); });
        entity.save("saveandnew");
        expect(order).toEqual([59, 0]);
    });
});

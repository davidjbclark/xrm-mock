import { XrmMockGenerator } from "../../src/xrm-mock-generator";
import { ClientContextMock } from "../../src/xrm-mock";

describe("Web API responses", () => {
    const id = "123";
    const result = { entityType: "account", id };
    const error = { errorCode: 42, message: "Access denied" };

    beforeEach(() => { XrmMockGenerator.initialise(); });

    it("prefers more specific arguments and records each call once, including unmatched calls", async () => {
        const api = XrmMockGenerator.WebApi;
        api.retrieveRecord("account", id, "?$select=name").resolves({ name: "Contoso" });
        api.retrieveRecord("account").resolves({ name: "Other" });

        expect(await Xrm.WebApi.retrieveRecord("account", id, "?$select=name")).toEqual({ name: "Contoso" });
        expect(await Xrm.WebApi.online.retrieveRecord("account", id)).toEqual({ name: "Other" });
        expect(() => Xrm.WebApi.retrieveRecord("contact", id)).toThrow("WebApi methods not implemented");
        expect(api.calls).toEqual([
            { method: "retrieveRecord", args: ["account", id, "?$select=name"] },
            { method: "retrieveRecord", args: ["account", id] },
            { method: "retrieveRecord", args: ["contact", id] },
        ]);
    });

    it("matches pages, consumes one-off responses in order and supports Xrm promise callbacks", async () => {
        const api = XrmMockGenerator.WebApi;
        const page = { entities: [{ name: "First" }], nextLink: "?page=2" };
        api.retrieveMultipleRecords("account", "?$select=name", 5)
            .rejectsOnce(error).resolvesOnce(page).resolves({ entities: [] });
        const read = () => Xrm.WebApi.retrieveMultipleRecords("account", "?$select=name", 5);
        expect(() => Xrm.WebApi.retrieveMultipleRecords("account", "?$select=name", 10)).toThrow();
        expect(await read().fail(reason => reason.message)).toBe(error.message);
        expect(await read()).toEqual(page);
        expect((await read()).entities).toEqual([]);
        expect((await read()).entities).toEqual([]);
    });

    it("matches write payloads by value and shares responses with offline calls", async () => {
        const api = XrmMockGenerator.WebApi;
        api.createRecord("account", { names: ["A"], active: true }).resolves(result);
        api.updateRecord("account", id).resolves(result);
        api.deleteRecord("account", id).rejects(error);
        expect(() => Xrm.WebApi.createRecord("account", { names: ["B"], active: true })).toThrow();
        expect(await Xrm.WebApi.offline.createRecord("account", { active: true, names: ["A"] })).toEqual(result);
        expect(await Xrm.WebApi.updateRecord("account", id, { active: false })).toEqual(result);
        await expect(Xrm.WebApi.deleteRecord("account", id)).rejects.toEqual(error);
        expect(api.calls[2]).toEqual({ method: "updateRecord", args: ["account", id, { active: false }] });
    });

    it("supports online actions and batches", async () => {
        const api = XrmMockGenerator.WebApi;
        const response = { ok: true, json: async () => result };
        const request = { getMetadata: () => ({ operationName: "Create" }) };
        api.execute(request).resolves(response);
        api.executeMultiple().resolves([response]);
        expect(await (await Xrm.WebApi.online.execute(request)).json()).toEqual(result);
        expect(await Xrm.WebApi.online.executeMultiple([request])).toEqual([response]);
        expect(api.calls.map(call => call.method)).toEqual(["execute", "executeMultiple"]);
    });

    it("keeps instances isolated and can clear both history and stubs", async () => {
        const old = Xrm.WebApi;
        const api = XrmMockGenerator.WebApi;
        api.deleteRecord("account", id).resolvesOnce(id);
        XrmMockGenerator.initialise();
        expect(() => Xrm.WebApi.deleteRecord("account", id)).toThrow();
        expect(await old.deleteRecord("account", id)).toBe(id);
        expect(() => old.deleteRecord("account", id)).toThrow();
        api.deleteRecord("account", id).resolves(id);
        api.reset();
        expect(api.calls).toEqual([]);
        expect(() => old.deleteRecord("account", id)).toThrow();
        expect(XrmMockGenerator.WebApi.calls).toHaveLength(1);
    });

    it("preserves queued outcomes and owning client state across transitions and reinitialisation", async () => {
        const old = Xrm.WebApi;
        const api = XrmMockGenerator.WebApi;
        const client = Xrm.Utility.getGlobalContext().client as ClientContextMock;
        const online = jest.spyOn(old.online, "retrieveRecord");
        const offline = jest.spyOn(old.offline, "retrieveRecord");
        api.retrieveRecord("account", id).resolvesOnce({ name: "First" }).rejectsOnce(error)
            .resolves({ name: "Fallback" });

        expect(await old.retrieveRecord("account", id)).toEqual({ name: "First" });
        expect(online).toHaveBeenCalledTimes(1);
        client.clientState = "Offline";
        await expect(old.retrieveRecord("account", id)).rejects.toEqual(error);
        expect(online).toHaveBeenCalledTimes(1);

        XrmMockGenerator.initialise();
        expect(await old.retrieveRecord("account", id)).toEqual({ name: "Fallback" });
        expect(online).toHaveBeenCalledTimes(1);
        client.clientState = "Online";
        expect(await old.retrieveRecord("account", id)).toEqual({ name: "Fallback" });
        expect(online).toHaveBeenCalledTimes(2);
        // The online client also forwards to this offline transport.
        expect(offline).toHaveBeenCalledTimes(4);
        expect(api.calls).toEqual(Array(4).fill({ method: "retrieveRecord", args: ["account", id] }));
        expect(() => Xrm.WebApi.retrieveRecord("account", id)).toThrow("WebApi methods not implemented");
        expect(XrmMockGenerator.WebApi.calls).toEqual([{ method: "retrieveRecord", args: ["account", id] }]);
    });
});

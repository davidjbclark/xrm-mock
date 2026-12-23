import { XrmMockGenerator } from "../../src/xrm-mock-generator";
import { ClientContextMock, ExecuteResponseMock } from "../../src/xrm-mock";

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

    it("reads seeded action and batch bodies while preserving partial responses, rejections and history", async () => {
        const api = XrmMockGenerator.WebApi;
        const request = { getMetadata: () => ({ operationName: "Create" }) };
        const partial = { ok: false, status: 400 };
        api.execute(request).rejectsOnce(error)
            .resolvesOnce(new ExecuteResponseMock({ body: JSON.stringify(result) })).resolves(partial);
        api.executeMultiple([request]).rejectsOnce(error).resolvesOnce([
            new ExecuteResponseMock({ body: JSON.stringify(result) }),
            new ExecuteResponseMock({ status: 204 }), partial,
        ]);
        await expect(Xrm.WebApi.online.execute(request)).rejects.toEqual(error);
        const response = await Xrm.WebApi.online.execute(request);
        expect(await response.json()).toEqual(result);
        expect(response.bodyUsed).toBe(true);
        expect(await Xrm.WebApi.online.execute(request)).toBe(partial);
        await expect(Xrm.WebApi.online.executeMultiple([request])).rejects.toEqual(error);
        const batch = await Xrm.WebApi.online.executeMultiple([request]);
        expect(await batch[0].json()).toEqual(result);
        expect(await batch[1].text()).toBe("");
        expect(batch[1].bodyUsed).toBe(false);
        expect(batch[2]).toBe(partial);
        expect(api.calls).toEqual([
            ...Array(3).fill({ method: "execute", args: [request] }),
            ...Array(2).fill({ method: "executeMultiple", args: [[request]] }),
        ]);
    });

    it("returns record references and legacy strings unchanged through every delete client", async () => {
        const api = XrmMockGenerator.WebApi;
        const record: Xrm.LookupValue = { ...result, name: "Contoso" };
        api.deleteRecord("account", id).resolvesOnce(record).rejectsOnce(error).resolves("legacy");
        expect(await Xrm.WebApi.deleteRecord("account", id)).toBe(record);
        await expect(Xrm.WebApi.online.deleteRecord("account", id)).rejects.toEqual(error);
        expect(await Xrm.WebApi.offline.deleteRecord("account", id)).toBe("legacy");
        expect(api.calls).toEqual(Array(3).fill({ method: "deleteRecord", args: ["account", id] }));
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

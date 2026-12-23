import { EntityMetadataMock, MainFormDescriptor, UtilityMock } from "../../src/xrm-mock";
import { XrmMockGenerator } from "../../src/xrm-mock-generator";

describe("Xrm.Utility metadata and actions", () => {
    let utility: UtilityMock;
    const metadata = new EntityMetadataMock({ LogicalName: "account" });
    const descriptor: MainFormDescriptor = {
        Attributes: ["name"], EntityLogicalName: "account", Id: "default", Label: "Account",
        Name: "Account", Sections: "general", ShowLabel: true, Visible: true,
    };

    function requests(owner: UtilityMock) {
        return {
            getEntityMetadata: () => owner.getEntityMetadata("account"),
            getEntityMainFormDescriptor: () => owner.getEntityMainFormDescriptor("account"),
            getAllowedStatusTransitions: () => owner.getAllowedStatusTransitions("account", 0),
            invokeProcessAction: () => owner.invokeProcessAction("new_Approve", {}),
        };
    }

    beforeEach(() => {
        utility = XrmMockGenerator.initialise().Utility as UtilityMock;
    });

    it("rejects unconfigured metadata asynchronously", async () => {
        await expect(Xrm.Utility.getEntityMetadata("account")).rejects.toThrow(
            "No response configured for Xrm.Utility.getEntityMetadata.");
    });

    it("rejects unconfigured transitions asynchronously", async () => {
        await expect(Xrm.Utility.getAllowedStatusTransitions("account", 0)).rejects.toThrow(
            "No response configured for Xrm.Utility.getAllowedStatusTransitions.");
    });

    it("rejects unconfigured actions asynchronously", async () => {
        await expect(Xrm.Utility.invokeProcessAction("new_Approve", {})).rejects.toThrow(
            "No response configured for Xrm.Utility.invokeProcessAction.");
    });

    it("exposes the main form descriptor entry point", () => {
        expect(utility).toHaveProperty("getEntityMainFormDescriptor", expect.any(Function));
    });

    it("rejects an unconfigured form descriptor asynchronously", async () => {
        const operation = utility.getEntityMainFormDescriptor("account");
        expect(utility.calls).toEqual([]);
        await expect(operation).rejects.toThrow("No response configured for Xrm.Utility.getEntityMainFormDescriptor.");
        expect(utility.calls).toEqual([{ method: "getEntityMainFormDescriptor", args: ["account"] }]);
    });

    it("selects independent metadata for two tables and requested attributes", async () => {
        const contact = new EntityMetadataMock({ LogicalName: "contact" });
        const filtered = new EntityMetadataMock({ LogicalName: "account", PrimaryNameAttribute: "name" });
        const attributes = ["name", "statuscode"];
        utility.responses.getEntityMetadata.when((entity, columns) => entity === "account" && columns?.join() === attributes.join())
            .resolves(filtered);
        utility.responses.getEntityMetadata.when((entity, columns) => entity === "account" && columns === undefined)
            .resolves(metadata);
        utility.responses.getEntityMetadata.when(entity => entity === "contact").resolves(contact);

        expect(await Xrm.Utility.getEntityMetadata("account")).toBe(metadata);
        expect(await Xrm.Utility.getEntityMetadata("contact")).toBe(contact);
        expect(await Xrm.Utility.getEntityMetadata("account", attributes)).toBe(filtered);
        await expect(Xrm.Utility.getEntityMetadata("account", ["other"])).rejects.toThrow("No response configured");
        expect(utility.calls).toEqual([
            { method: "getEntityMetadata", args: ["account"] },
            { method: "getEntityMetadata", args: ["contact"] },
            { method: "getEntityMetadata", args: ["account", attributes] },
            { method: "getEntityMetadata", args: ["account", ["other"]] },
        ]);
        expect(utility.calls[2].args[1]).toBe(attributes);
    });

    it("distinguishes a default form, a specific form and a different table", async () => {
        const specific = { ...descriptor, Id: "custom", Name: "Custom" };
        const contact = { ...descriptor, EntityLogicalName: "contact", Id: "contact-main" };
        utility.responses.getEntityMainFormDescriptor.when((entity, id) => entity === "account" && id === undefined)
            .resolves(descriptor);
        utility.responses.getEntityMainFormDescriptor.when((entity, id) => entity === "account" && id === "custom")
            .resolves(specific);
        utility.responses.getEntityMainFormDescriptor.when(entity => entity === "contact").resolves(contact);
        expect(await utility.getEntityMainFormDescriptor("account")).toBe(descriptor);
        expect(await utility.getEntityMainFormDescriptor("account", "custom")).toBe(specific);
        expect(await utility.getEntityMainFormDescriptor("contact")).toBe(contact);
        await expect(utility.getEntityMainFormDescriptor("account", "missing")).rejects.toThrow("No response configured");
        expect(utility.calls).toEqual([
            { method: "getEntityMainFormDescriptor", args: ["account"] },
            { method: "getEntityMainFormDescriptor", args: ["account", "custom"] },
            { method: "getEntityMainFormDescriptor", args: ["contact"] },
            { method: "getEntityMainFormDescriptor", args: ["account", "missing"] },
        ]);
    });

    it("distinguishes numeric status codes and tables, including empty transitions", async () => {
        utility.responses.getAllowedStatusTransitions.when((entity, code) => entity === "account" && code === 0).resolves([1, 2]);
        utility.responses.getAllowedStatusTransitions.when((entity, code) => entity === "account" && code === 1).resolves([]);
        utility.responses.getAllowedStatusTransitions.when((entity, code) => entity === "contact" && code === 0).resolves([3]);
        expect(await Xrm.Utility.getAllowedStatusTransitions("account", 0)).toEqual([1, 2]);
        expect(await Xrm.Utility.getAllowedStatusTransitions("account", 1)).toEqual([]);
        expect(await Xrm.Utility.getAllowedStatusTransitions("contact", 0)).toEqual([3]);
        await expect(Xrm.Utility.getAllowedStatusTransitions("contact", 1)).rejects.toThrow("No response configured");
        expect(utility.calls).toEqual([
            { method: "getAllowedStatusTransitions", args: ["account", 0] },
            { method: "getAllowedStatusTransitions", args: ["account", 1] },
            { method: "getAllowedStatusTransitions", args: ["contact", 0] },
            { method: "getAllowedStatusTransitions", args: ["contact", 1] },
        ]);
    });

    it("matches action names and parameters and returns supplied outputs through promise callbacks", async () => {
        const parameters = { Target: { entityName: "account", id: "42" }, approved: true };
        const result = { approved: true, id: "42" };
        utility.responses.invokeProcessAction.when((name, input) => name === "new_Approve" && input?.Target.id === "42")
            .resolves(result);
        utility.responses.invokeProcessAction.when((name, input) => name === "new_Approve" && input?.Target.id === "43")
            .resolves({ approved: false });
        utility.responses.invokeProcessAction.when(name => name === "new_Other").resolves({ other: true });
        const success = jest.fn(value => value);
        const finished = jest.fn();
        const operation = Xrm.Utility.invokeProcessAction("new_Approve", parameters);
        expect(utility.calls).toEqual([]);
        expect(await operation.then(success).always(finished)).toBe(result);
        expect(await Xrm.Utility.invokeProcessAction("new_Approve", { Target: { id: "43" } })).toEqual({ approved: false });
        expect(await Xrm.Utility.invokeProcessAction("new_Other", {})).toEqual({ other: true });
        await expect(Xrm.Utility.invokeProcessAction("new_Approve", { Target: { id: "missing" } })).rejects.toThrow("No response configured");
        expect(success).toHaveBeenCalledTimes(1);
        expect(success).toHaveBeenCalledWith(result);
        expect(finished).toHaveBeenCalledTimes(1);
        expect(utility.calls).toHaveLength(4);
        expect(utility.calls[0]).toEqual({ method: "invokeProcessAction", args: ["new_Approve", parameters] });
        expect(utility.calls[0].args[1]).toBe(parameters);
    });

    it.each([
        "getEntityMetadata", "getEntityMainFormDescriptor", "getAllowedStatusTransitions", "invokeProcessAction",
    ] as const)("delivers %s failures asynchronously to the error callback and records once", async method => {
        const denied = { errorCode: 1, message: "Unavailable" };
        utility.responses[method].rejects(denied);
        const operation: Xrm.Async.PromiseLike<unknown> = requests(utility)[method]();
        expect(utility.calls).toEqual([]);
        const failure = jest.fn();
        await operation.then(undefined, failure);
        expect(failure).toHaveBeenCalledTimes(1);
        expect(failure).toHaveBeenCalledWith(denied);
        expect(utility.calls).toHaveLength(1);
        expect(utility.calls[0].method).toBe(method);
    });

    it("reserves concurrent rule outcomes before later fixture changes and uses fallback after exhaustion", async () => {
        const denied = { message: "Action denied" };
        const response = utility.responses.invokeProcessAction;
        const rule = response.when(name => name === "new_Approve");
        rule.resolvesOnce({ order: 1 }).rejectsOnce(denied);
        response.resolves({ fallback: true });
        const first = Xrm.Utility.invokeProcessAction("new_Approve", {});
        const second = Xrm.Utility.invokeProcessAction("new_Approve", {});
        const third = Xrm.Utility.invokeProcessAction("new_Approve", {});
        const failed = expect(second).rejects.toBe(denied);
        response.resolves({ changed: true });
        expect(utility.calls).toEqual([]);
        expect(await first).toEqual({ order: 1 });
        await failed;
        expect(await third).toEqual({ fallback: true });
        expect(await Xrm.Utility.invokeProcessAction("new_Approve", {})).toEqual({ changed: true });
        expect(utility.calls).toHaveLength(4);
    });

    it("uses the first matching configured rule without consuming unrelated rules", async () => {
        const response = utility.responses.getAllowedStatusTransitions;
        response.when(entity => entity === "contact").resolvesOnce([9]);
        response.when(() => true).resolvesOnce([1]);
        response.when(() => true).resolves([2]);
        response.resolves([3]);
        expect(await Xrm.Utility.getAllowedStatusTransitions("account", 0)).toEqual([1]);
        expect(await Xrm.Utility.getAllowedStatusTransitions("account", 0)).toEqual([2]);
        expect(await Xrm.Utility.getAllowedStatusTransitions("contact", 0)).toEqual([9]);
        expect(await Xrm.Utility.getAllowedStatusTransitions("contact", 0)).toEqual([2]);
    });

    it("preserves omitted, explicit undefined and empty optional inputs in history", async () => {
        utility.responses.getEntityMetadata.resolves(metadata);
        utility.responses.getEntityMainFormDescriptor.resolves(descriptor);
        utility.responses.invokeProcessAction.resolves({});
        await Xrm.Utility.getEntityMetadata("account", undefined);
        await Xrm.Utility.getEntityMetadata("account", []);
        await utility.getEntityMainFormDescriptor("account", undefined);
        await utility.invokeProcessAction("new_Approve");
        await utility.invokeProcessAction("new_Approve", undefined);
        expect(utility.calls).toEqual([
            { method: "getEntityMetadata", args: ["account", undefined] },
            { method: "getEntityMetadata", args: ["account", []] },
            { method: "getEntityMainFormDescriptor", args: ["account", undefined] },
            { method: "invokeProcessAction", args: ["new_Approve"] },
            { method: "invokeProcessAction", args: ["new_Approve", undefined] },
        ]);
    });

    it("clears request rules, queues and fallback on reset without changing completed history", async () => {
        const response = utility.responses.getEntityMetadata;
        response.resolves(metadata).resolvesOnce(metadata);
        const rule = response.when(entity => entity === "account").resolves(metadata).resolvesOnce(metadata);
        expect(await Xrm.Utility.getEntityMetadata("account")).toBe(metadata);
        response.reset();
        // Retaining the old rule cannot restore a rule removed by reset.
        rule.resolves(metadata);
        await expect(Xrm.Utility.getEntityMetadata("account")).rejects.toThrow("No response configured");
        response.resolves(metadata);
        expect(await Xrm.Utility.getEntityMetadata("contact")).toBe(metadata);
        expect(utility.calls).toHaveLength(3);
    });

    it("isolates all four response fixtures and histories across initialisation, including pending calls", async () => {
        utility.responses.getEntityMetadata.when(() => true).resolves(metadata);
        utility.responses.getEntityMainFormDescriptor.when(() => true).resolves(descriptor);
        utility.responses.getAllowedStatusTransitions.when(() => true).resolves([1]);
        utility.responses.invokeProcessAction.when(() => true).resolves({ approved: true });
        const pending = utility.getEntityMetadata("account");
        const fresh = XrmMockGenerator.initialise().Utility as UtilityMock;
        expect(fresh.calls).toEqual([]);
        for (const method of Object.keys(requests(utility)) as (keyof ReturnType<typeof requests>)[]) {
            expect(fresh.responses[method]).not.toBe(utility.responses[method]);
            await expect(requests(fresh)[method]()).rejects.toThrow("No response configured");
        }
        expect(await pending).toBe(metadata);
        expect(await utility.getEntityMainFormDescriptor("account")).toBe(descriptor);
        expect(await utility.getAllowedStatusTransitions("account", 0)).toEqual([1]);
        expect(await utility.invokeProcessAction("new_Approve", {})).toEqual({ approved: true });
        expect(utility.calls).toHaveLength(4);
        expect(fresh.calls).toHaveLength(4);
        fresh.responses.lookupObjects.resolves([{ entityType: "account", id: "1" }]);
        expect(await Xrm.Utility.lookupObjects({ entityTypes: ["account"] })).toHaveLength(1);
        expect(utility.lookupObjectsCalls).toEqual([]);
    });
});

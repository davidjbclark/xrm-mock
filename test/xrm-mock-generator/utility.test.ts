import { MockResponse, UtilityMock, XrmMockGenerator } from "../../src";

describe("Xrm.Utility", () => {
    let utility: UtilityMock;
    const options = { entityTypes: ["contact"] };
    const contact = { entityType: "contact", id: "1", name: "Alex" };

    beforeEach(() => {
        utility = XrmMockGenerator.initialise().Utility;
    });

    it("resolves a cancelled lookup without a selection and records the options asynchronously", async () => {
        const lookup = Xrm.Utility.lookupObjects(options);
        expect(utility).toMatchObject({ lookupObjectsCalls: [] });
        expect(await lookup).toEqual([]);
        expect(utility).toMatchObject({ lookupObjectsCalls: [options] });
    });

    it("reserves single and multiple selections in call order and allows explicit cancellation", async () => {
        const other = { entityType: "contact", id: "2", name: "Sam" };
        const multiple = { ...options, allowMultiSelect: true };
        const lookupObjects = new MockResponse<Xrm.LookupValue[]>();
        Object.assign(utility, { responses: { lookupObjects } });
        lookupObjects.resolvesOnce([contact]).resolvesOnce([]).resolves([contact, other]);

        const first = Xrm.Utility.lookupObjects(options);
        const cancelled = Xrm.Utility.lookupObjects(options);
        const last = Xrm.Utility.lookupObjects(multiple);
        lookupObjects.reset();
        expect(await last).toEqual([contact, other]);
        expect(await first).toEqual([contact]);
        expect(await cancelled).toEqual([]);
        expect(utility).toMatchObject({ lookupObjectsCalls: [options, options, multiple] });
    });

    it("records a failed lookup and lets the caller close progress in finally", async () => {
        const error = { errorCode: 403, message: "Access denied" };
        const lookupObjects = new MockResponse<Xrm.LookupValue[]>().rejectsOnce(error);
        Object.assign(utility, { responses: { lookupObjects } });
        const pending = Xrm.Utility.lookupObjects(options);
        Xrm.Utility.showProgressIndicator("Finding contacts");
        try {
            await expect(pending).rejects.toBe(error);
            expect(utility).toMatchObject({ progressIndicatorMessage: "Finding contacts" });
        } finally {
            Xrm.Utility.closeProgressIndicator();
        }
        expect(utility).toMatchObject({ progressIndicatorMessage: null, lookupObjectsCalls: [options] });
    });

    it("returns the current record until a page context is supplied", () => {
        const entity = { entityName: "account", id: "42" };
        utility = XrmMockGenerator.initialise({ entity }).Utility;
        expect(Xrm.Utility.getPageContext().input).toEqual({
            pageType: "entityrecord", entityName: "account", entityId: "42",
        });
        const pageContext = { input: { pageType: "entitylist", entityName: "contact" } };
        Object.assign(utility, { pageContext });
        expect(Xrm.Utility.getPageContext()).toBe(pageContext);
    });

    it("returns the configured Learning Path attribute name", () => {
        Object.assign(utility, { learningPathAttributeName: "data-help" });
        expect(Xrm.Utility.getLearningPathAttributeName()).toBe("data-help");
    });

    it("keeps the same key distinct across web resources and preserves empty strings", () => {
        Object.assign(utility, { resourceStrings: {
            accounts: { title: "Accounts", subtitle: "" },
            people: { title: "Contacts" },
        } });
        expect(Xrm.Utility.getResourceString("accounts", "title")).toBe("Accounts");
        expect(Xrm.Utility.getResourceString("people", "title")).toBe("Contacts");
        expect(Xrm.Utility.getResourceString("accounts", "subtitle")).toBe("");
        expect(Xrm.Utility.getResourceString("people", "subtitle")).toBeNull();
        expect(Xrm.Utility.getResourceString("people", "constructor")).toBeNull();
        expect(() => Xrm.Utility.getResourceString("missing", "title")).toThrow("missing does not exist.");
        expect(() => Xrm.Utility.getResourceString("toString", "title")).toThrow("toString does not exist.");
    });

    it("updates the displayed progress message", () => {
        Xrm.Utility.showProgressIndicator("Saving");
        expect(utility).toMatchObject({ progressIndicatorMessage: "Saving" });
        Xrm.Utility.showProgressIndicator("Refreshing");
        expect(utility).toMatchObject({ progressIndicatorMessage: "Refreshing" });
    });

    it("allows repeated closes even when there is no progress dialog", () => {
        Xrm.Utility.closeProgressIndicator();
        Xrm.Utility.showProgressIndicator("");
        expect(utility).toMatchObject({ progressIndicatorMessage: "" });
        Xrm.Utility.closeProgressIndicator();
        Xrm.Utility.closeProgressIndicator();
        expect(utility).toMatchObject({ progressIndicatorMessage: null });
    });

    it("records the parent grid's record reference", () => {
        Xrm.Utility.refreshParentGrid(contact);
        expect(utility).toMatchObject({ refreshParentGridCalls: [contact] });
    });

    it("starts fresh without moving a pending lookup or clearing the original form", async () => {
        const lookupObjects = new MockResponse<Xrm.LookupValue[]>().resolves([contact]);
        Object.assign(utility, {
            responses: { lookupObjects },
            learningPathAttributeName: "data-help",
            resourceStrings: { people: { title: "Contacts" } },
            pageContext: { input: { pageType: "entitylist", entityName: "contact" } },
        });
        const pending = Xrm.Utility.lookupObjects(options);
        Xrm.Utility.refreshParentGrid(contact);
        Xrm.Utility.showProgressIndicator("Loading");

        const next = XrmMockGenerator.initialise().Utility;
        expect(await pending).toEqual([contact]);
        expect(next).toMatchObject({
            lookupObjectsCalls: [], refreshParentGridCalls: [], progressIndicatorMessage: null,
        });
        expect(await Xrm.Utility.lookupObjects(options)).toEqual([]);
        expect(Xrm.Utility.getPageContext().input.pageType).toBe("entityrecord");
        expect(Xrm.Utility.getLearningPathAttributeName()).toBe("");
        expect(() => Xrm.Utility.getResourceString("people", "title")).toThrow("people does not exist.");
        expect(utility).toMatchObject({
            lookupObjectsCalls: [options], refreshParentGridCalls: [contact], progressIndicatorMessage: "Loading",
        });
        expect(utility.getResourceString("people", "title")).toBe("Contacts");
    });
});

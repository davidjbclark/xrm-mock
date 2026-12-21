import { UtilityMock, XrmMockGenerator } from "../../src";

describe("Xrm.Utility", () => {
    let utility: UtilityMock;
    const options = { entityTypes: ["contact"] };
    const contact = { entityType: "contact", id: "1", name: "Alex" };

    beforeEach(() => {
        utility = XrmMockGenerator.initialise().Utility;
    });

    it("resolves a cancelled lookup without a selection and records the options asynchronously", async () => {
        const lookup = Xrm.Utility.lookupObjects(options);
        expect(utility.lookupObjectsCalls).toHaveLength(0);
        expect(await lookup).toEqual([]);
        expect(utility.lookupObjectsCalls).toEqual([options]);
    });

    it("reserves single and multiple selections in call order and allows explicit cancellation", async () => {
        const other = { entityType: "contact", id: "2", name: "Sam" };
        const multiple = { ...options, allowMultiSelect: true };
        const lookupObjects = utility.responses.lookupObjects;
        lookupObjects.resolvesOnce([contact]).resolvesOnce([]).resolves([contact, other]);

        const first = Xrm.Utility.lookupObjects(options);
        const cancelled = Xrm.Utility.lookupObjects(options);
        const last = Xrm.Utility.lookupObjects(multiple);
        lookupObjects.reset();
        expect(await last).toEqual([contact, other]);
        expect(await first).toEqual([contact]);
        expect(await cancelled).toEqual([]);
        expect(utility.lookupObjectsCalls).toEqual([options, options, multiple]);
    });

    it("records a failed lookup and lets the caller close progress in finally", async () => {
        const error = { errorCode: 403, message: "Access denied" };
        utility.responses.lookupObjects.rejectsOnce(error);
        Xrm.Utility.showProgressIndicator("Finding contacts");
        try {
            await expect(Xrm.Utility.lookupObjects(options)).rejects.toBe(error);
            expect(utility.progressIndicatorMessage).toBe("Finding contacts");
        } finally {
            Xrm.Utility.closeProgressIndicator();
        }
        expect(utility.progressIndicatorMessage).toBeNull();
        expect(utility.lookupObjectsCalls).toEqual([options]);
    });

    it("returns the current record until a page context is supplied", () => {
        const entity = { entityName: "account", id: "42" };
        utility = XrmMockGenerator.initialise({ entity }).Utility;
        expect(Xrm.Utility.getPageContext().input).toEqual({
            pageType: "entityrecord", entityName: "account", entityId: "42",
        });
        utility.pageContext = { input: { pageType: "entitylist", entityName: "contact" } };
        expect(Xrm.Utility.getPageContext()).toBe(utility.pageContext);
    });

    it("returns the configured Learning Path attribute name", () => {
        utility.learningPathAttributeName = "data-help";
        expect(Xrm.Utility.getLearningPathAttributeName()).toBe("data-help");
    });

    it("never pairs a supplied global context with another form's record", () => {
        const original = utility.getGlobalContext();
        XrmMockGenerator.initialise({ entity: { entityName: "account", id: "42" } });
        const detached = new UtilityMock(original);
        const current = new UtilityMock();
        XrmMockGenerator.initialise();

        expect(detached.getGlobalContext()).toBe(original);
        expect(detached.getPageContext().input).not.toHaveProperty("entityId", "42");
        expect(current.getPageContext().input).toEqual({
            pageType: "entityrecord", entityName: "account", entityId: "42",
        });
    });

    it("keeps the same key distinct across web resources and preserves empty strings", () => {
        utility.resourceStrings = {
            accounts: { title: "Accounts", subtitle: "" },
            people: { title: "Contacts" },
        };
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
        expect(utility.progressIndicatorMessage).toBe("Saving");
        Xrm.Utility.showProgressIndicator("Refreshing");
        expect(utility.progressIndicatorMessage).toBe("Refreshing");
    });

    it("allows repeated closes even when there is no progress dialog", () => {
        Xrm.Utility.closeProgressIndicator();
        Xrm.Utility.showProgressIndicator("");
        expect(utility.progressIndicatorMessage).toBe("");
        Xrm.Utility.closeProgressIndicator();
        expect(utility.progressIndicatorMessage).toBeNull();
        Xrm.Utility.closeProgressIndicator();
        expect(utility.progressIndicatorMessage).toBeNull();
    });

    it("records the parent grid's record reference", () => {
        Xrm.Utility.refreshParentGrid(contact);
        expect(utility.refreshParentGridCalls).toEqual([contact]);
        expect(utility.refreshParentGridCalls[0]).toBe(contact);
    });

    it("starts fresh without moving a pending lookup or clearing the original form", async () => {
        utility.responses.lookupObjects.resolves([contact]);
        utility.learningPathAttributeName = "data-help";
        utility.resourceStrings.people = { title: "Contacts" };
        utility.pageContext = { input: { pageType: "entitylist", entityName: "contact" } };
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

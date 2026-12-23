import { XrmMockGenerator } from "../../src";

describe("Global context regressions", () => {
    beforeEach(() => { XrmMockGenerator.initialise(); });

    it("returns null for missing settings including inherited object names", () => {
        expect(XrmMockGenerator.context.getCurrentAppSetting("missing")).toBeNull();
        expect(XrmMockGenerator.context.getCurrentAppSetting("constructor")).toBeNull();
    });

    it("prefixes the organisation before the resource path", () => {
        XrmMockGenerator.context.orgUniqueName = "Contoso";
        expect(Xrm.Utility.getGlobalContext().prependOrgName("/test")).toBe("/Contoso/test");
    });

    it("derives online client settings without throwing", () => {
        const client = Xrm.Utility.getGlobalContext().client;
        expect(client.isOffline()).toBe(false);
    });

    it("returns network availability without throwing", () => {
        expect(Xrm.Utility.getGlobalContext().client.isNetworkAvailable()).toBe(true);
    });

    it("returns the desktop form factor without throwing", () => {
        expect(Xrm.Utility.getGlobalContext().client.getFormFactor()).toBe(1);
    });

    it("returns a deterministic user time zone offset without throwing", () => {
        expect(Xrm.Utility.getGlobalContext().userSettings.getTimeZoneOffsetMinutes()).toBe(0);
    });
});

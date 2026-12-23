import {
    ClientContextMock, ContextMock, ISaveSettingOptions, OrganizationSettingsMock, UserSettingsMock, WindowMock, XrmMockGenerator,
} from "../../src";

describe("Global context settings", () => {
    beforeEach(() => { XrmMockGenerator.initialise(); });

    it("prefixes organisation paths and preserves both on-premises spellings", () => {
        const context = XrmMockGenerator.context;
        context.orgUniqueName = "Contoso";
        expect(context.prependOrgName("/test")).toBe("/Contoso/test");
        expect(context.prependOrgName("")).toBe("/Contoso");
        context.orgUniqueName = "";
        expect(context.prependOrgName("/test")).toBe("//test");
        for (const onPremise of [false, true]) {
            context.onPremise = onPremise;
            expect(context.isOnPremises()).toBe(onPremise);
            expect(context.isOnPremise()).toBe(onPremise);
        }
    });

    it("derives offline and network defaults from the current client state", () => {
        const client = new ClientContextMock("Web", "Online");
        expect(client.getFormFactor()).toBe(1);
        expect(client.isOffline()).toBe(false);
        expect(client.isNetworkAvailable()).toBe(true);
        client.clientState = "Offline";
        expect(client.isOffline()).toBe(true);
        expect(client.isNetworkAvailable()).toBe(false);
        client.clientState = "Online";
        expect(client.isOffline()).toBe(false);
        expect(client.isNetworkAvailable()).toBe(true);
    });

    it("keeps explicit connectivity independent of offline mode and preserves all form factors", () => {
        for (const formFactor of [0, 1, 2, 3]) {
            const client = new ClientContextMock("Mobile", "Offline", { formFactor, networkAvailable: true });
            expect(client.getFormFactor()).toBe(formFactor);
            expect(client.isOffline()).toBe(true);
            expect(client.isNetworkAvailable()).toBe(true);
            client.networkAvailable = false;
            client.clientState = "Online";
            expect(client.isOffline()).toBe(false);
            expect(client.isNetworkAvailable()).toBe(false);
        }
        expect(new ClientContextMock("Mobile", "Offline").getFormFactor()).toBe(2);
        expect(new ClientContextMock("Outlook", "Online").getFormFactor()).toBe(1);
    });

    it("returns deterministic and configured user offsets through the generated global context", () => {
        expect(Xrm.Utility.getGlobalContext().userSettings.getTimeZoneOffsetMinutes()).toBe(0);
        for (const timeZoneOffset of [-330, 0, 480]) {
            const userSettings = new UserSettingsMock({
                isGuidedHelpEnabled: false, isHighContrastEnabled: false, isRTL: false,
                userId: "user", userName: "Test", timeZoneOffset,
            });
            const context = new ContextMock({ clientContext: new ClientContextMock("Web", "Online"), userSettings });
            XrmMockGenerator.initialise({ context });
            expect(Xrm.Utility.getGlobalContext().userSettings).toBe(userSettings);
            expect(Xrm.Utility.getGlobalContext().userSettings.getTimeZoneOffsetMinutes()).toBe(timeZoneOffset);
        }
    });

    it("exposes organisation trial and full-name fixtures while retaining injected settings", () => {
        const defaults = XrmMockGenerator.context.organizationSettings;
        expect(defaults.isTrialOrganization).toBe(false);
        expect(defaults.organizationExpiryDate).toBeNull();
        expect(defaults.fullNameConventionCode).toBe(1);
        const expiry = new Date("2027-01-01T00:00:00Z");
        const organizationSettings = new OrganizationSettingsMock({
            isTrialOrganization: true, organizationExpiryDate: expiry, fullNameConventionCode: 0,
        });
        const context = new ContextMock({
            clientContext: XrmMockGenerator.context.client, userSettings: XrmMockGenerator.context.userSettings,
            organizationSettings,
        });
        XrmMockGenerator.initialise({ context });
        expect(Xrm.Utility.getGlobalContext().organizationSettings).toBe(organizationSettings);
        expect(context.organizationSettings.isTrialOrganization).toBe(true);
        expect(context.organizationSettings.organizationExpiryDate).toBe(expiry);
        expect(context.organizationSettings.fullNameConventionCode).toBe(0);
    });

    it("saves effective settings asynchronously with options and missing-value handling", async () => {
        const context = XrmMockGenerator.context;
        const options: ISaveSettingOptions = { overrideScope: 2, solutionUniqueName: "test" };
        expect(context.getCurrentAppSetting("missing")).toBeNull();
        expect(context.getCurrentAppSetting("constructor")).toBeNull();
        for (const value of [false, 0, ""]) {
            const result = context.saveSettingValue("setting", value, options);
            expect(context.getCurrentAppSetting("setting")).not.toBe(value);
            await expect(result).resolves.toBeUndefined();
            expect(context.getCurrentAppSetting("setting")).toBe(value);
        }
        expect(context.saveSettingValueCalls).toEqual([false, 0, ""].map(value => ({ settingName: "setting", value, options })));
        await context.saveSettingValue("__proto__", "safe");
        expect(context.getCurrentAppSetting("__proto__")).toBe("safe");
    });

    it("reserves queued save failures in call order and isolates outcomes, history and seeded values", async () => {
        const seed = { setting: "initial" };
        const components = { clientContext: XrmMockGenerator.context.client, userSettings: XrmMockGenerator.context.userSettings,
            currentAppSettings: seed };
        const first = new ContextMock(components);
        const second = new ContextMock(components);
        const error = { errorCode: 123, message: "Denied" };
        first.responses.saveSettingValue.rejectsOnce(error).resolvesOnce(undefined);
        const failed = first.saveSettingValue("setting", "rejected");
        const succeeded = first.saveSettingValue("setting", "saved");
        await expect(failed).rejects.toBe(error);
        await expect(succeeded).resolves.toBeUndefined();
        expect(first.getCurrentAppSetting("setting")).toBe("saved");
        expect(second.getCurrentAppSetting("setting")).toBe("initial");
        expect(seed.setting).toBe("initial");
        expect(second.saveSettingValueCalls).toEqual([]);
        expect(first.saveSettingValueCalls).toHaveLength(2);
        await first.saveSettingValue("setting", "fallback");
        expect(first.getCurrentAppSetting("setting")).toBe("fallback");
        first.responses.saveSettingValue.rejects(error);
        await expect(first.saveSettingValue("setting", "never")).rejects.toBe(error);
        expect(first.getCurrentAppSetting("setting")).toBe("fallback");
    });

    it("uses local web resource facades without changing an unrelated host global", () => {
        const host = globalThis as typeof globalThis & { GetGlobalContext?: () => unknown };
        const previous = Object.getOwnPropertyDescriptor(host, "GetGlobalContext");
        const unrelated = () => "host";
        Object.defineProperty(host, "GetGlobalContext", { value: unrelated, configurable: true });
        try {
            const first = XrmMockGenerator.initialise();
            const resource = new WindowMock(first);
            const GetGlobalContext = () => resource.GetGlobalContext();
            const second = XrmMockGenerator.initialise();
            expect(GetGlobalContext()).toBe(first.Utility.getGlobalContext());
            expect(new WindowMock(second).GetGlobalContext()).toBe(second.Utility.getGlobalContext());
            expect(GetGlobalContext()).not.toBe(second.Utility.getGlobalContext());
            expect(host.GetGlobalContext).toBe(unrelated);
            expect(host.GetGlobalContext()).toBe("host");
        } finally {
            if (previous) Object.defineProperty(host, "GetGlobalContext", previous);
            else delete host.GetGlobalContext;
        }
    });
});

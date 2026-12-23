import { NavigationStaticMock, XrmMockGenerator } from "../../src";

describe("navigation completion results", () => {
    let navigation: NavigationStaticMock;
    beforeEach(() => { navigation = XrmMockGenerator.initialise().Navigation; });

    it("completes main form and error dialog calls without a placeholder result", async () => {
        expect(await Xrm.Navigation.openForm({ entityName: "account" })).toBeUndefined();
        expect(await Xrm.Navigation.openErrorDialog({ message: "Unavailable" })).toBeUndefined();
        expect(navigation.formCalls).toHaveLength(1);
        expect(navigation.errorDialogCalls).toHaveLength(1);
    });

    it("returns an empty saved-reference list for unconfigured quick create", async () => {
        expect(await Xrm.Navigation.openForm({ entityName: "account", useQuickCreateForm: true }))
            .toEqual({ savedEntityReference: [] });
    });

    it("completes an error dialog without a placeholder result independently of form navigation", async () => {
        expect(await Xrm.Navigation.openErrorDialog({ message: "Unavailable" })).toBeUndefined();
        expect(navigation.errorDialogCalls).toHaveLength(1);
    });

    it("returns no value for inline navigation and ordinary dialogs", async () => {
        expect(await Xrm.Navigation.navigateTo({ pageType: "entitylist", entityName: "account" })).toBeUndefined();
        expect(await Xrm.Navigation.navigateTo({ pageType: "entityrecord", entityName: "account" }, { target: 1 }))
            .toBeUndefined();
        expect(await Xrm.Navigation.navigateTo({ pageType: "entityrecord", entityName: "account", entityId: "1" }, { target: 2 }))
            .toBeUndefined();
        expect(await Xrm.Navigation.navigateTo({ pageType: "webresource", webresourceName: "test.html" }, { target: 2 }))
            .toBeUndefined();
    });

    it("returns an empty saved-reference list for an unconfigured create dialog", async () => {
        expect(await Xrm.Navigation.navigateTo({ pageType: "entityrecord", entityName: "account" }, { target: 2 }))
            .toEqual({ savedEntityReference: [] });
    });

    it("returns an unset page output when an unconfigured generative dialog closes", async () => {
        const page: Xrm.Navigation.GenerativePage = { pageType: "generative", pageId: "page" };
        expect(await Xrm.Navigation.navigateTo(page, { target: 2 })).toEqual({ returnValue: undefined });
        expect(await Xrm.Navigation.navigateTo(page)).toBeUndefined();
    });

    it("keeps default saved-reference lists separate and resets page failures to the operation default", async () => {
        const first = await Xrm.Navigation.openForm({ useQuickCreateForm: true });
        first.savedEntityReference.push({ entityType: "account", id: "first", name: "First" });
        expect(await Xrm.Navigation.openForm({ useQuickCreateForm: true })).toEqual({ savedEntityReference: [] });
        const error = { errorCode: 1, message: "Failed" };
        navigation.responses.navigateTo.rejectsOnce(error);
        const page: Xrm.Navigation.PageInputEntityRecord = { pageType: "entityrecord", entityName: "account" };
        const pending = Xrm.Navigation.navigateTo(page, { target: 2 });
        expect(navigation.navigateToCalls).toHaveLength(0);
        await expect(pending).rejects.toBe(error);
        expect(navigation.navigateToCalls).toHaveLength(1);
        expect(await Xrm.Navigation.navigateTo(page, { target: 2 })).toEqual({ savedEntityReference: [] });
        navigation.responses.navigateTo.resolves({ selected: true });
        navigation.responses.navigateTo.reset();
        expect(await Xrm.Navigation.navigateTo(page)).toBeUndefined();
    });

    it("preserves queued saved references, custom results, rejections and delayed call history", async () => {
        const saved = { savedEntityReference: [{ entityType: "account", id: "saved", name: "Contoso" }] };
        const error = { errorCode: 1, message: "Failed" };
        navigation.responses.openForm.resolvesOnce(saved).rejectsOnce(error);
        navigation.responses.navigateTo.resolvesOnce(saved).resolves({ selected: "custom" });
        navigation.responses.openErrorDialog.resolvesOnce(undefined).rejectsOnce(error);
        const options = { entityName: "account", useQuickCreateForm: true };
        const parameters = { name: "Contoso" };
        const opening = Xrm.Navigation.openForm(options, parameters);
        expect(navigation.formCalls).toEqual([]);
        expect(await opening).toBe(saved);
        expect(navigation.formCalls).toEqual([{ entityFormOptions: options, formParameters: parameters }]);
        await expect(Xrm.Navigation.openForm(options)).rejects.toBe(error);
        expect(navigation.formCalls).toHaveLength(2);
        const input: Xrm.Navigation.PageInputEntityRecord = { pageType: "entityrecord", entityName: "account" };
        expect(await Xrm.Navigation.navigateTo(input, { target: 2 })).toBe(saved);
        expect(await Xrm.Navigation.navigateTo(input)).toEqual({ selected: "custom" });
        expect(await Xrm.Navigation.openErrorDialog({ message: "Test" })).toBeUndefined();
        await expect(Xrm.Navigation.openErrorDialog({ message: "Test" })).rejects.toBe(error);
        expect(navigation.errorDialogCalls).toHaveLength(2);
        XrmMockGenerator.initialise();
        expect(await Xrm.Navigation.openForm(options)).toEqual({ savedEntityReference: [] });
        expect(navigation.formCalls).toHaveLength(2);
        expect(navigation.navigateToCalls).toHaveLength(2);
    });
});

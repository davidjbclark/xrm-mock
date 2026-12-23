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

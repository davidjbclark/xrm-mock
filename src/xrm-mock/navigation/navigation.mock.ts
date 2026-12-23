import { MockResponse } from "../async/mockresponse";
import { XrmPromiseMock } from "../async/xrmpromise/xrmpromise.mock";

type PageInput = Parameters<Xrm.Navigation["navigateTo"]>[0];
type SavedEntityResult = { savedEntityReference: Xrm.LookupValue[] };
// Older clients also accept openInNewWindow on the dialog options.
type WebResourceOptions = NonNullable<Parameters<Xrm.Navigation["openWebResource"]>[1]> & { openInNewWindow?: boolean };

function respond<T>(response: MockResponse<T>, record: () => void, defaultValue: T): Xrm.Async.PromiseLike<T> {
    const outcome = response.take();
    return XrmPromiseMock.delay(() => {
        record();
        return outcome ? outcome() : defaultValue;
    });
}

export class NavigationStaticMock implements Xrm.Navigation {
    public readonly responses = {
        navigateTo: new MockResponse<unknown>(),
        openAlertDialog: new MockResponse<void>(),
        openConfirmDialog: new MockResponse<Xrm.Navigation.ConfirmResult>(),
        openErrorDialog: new MockResponse<void>(),
        openForm: new MockResponse<SavedEntityResult | void>(),
    };
    public alertDialogCalls: {
        alertStrings: Xrm.Navigation.AlertStrings,
        alertOptions?: Xrm.Navigation.DialogSizeOptions,
    }[] = [];
    public confirmDialogCalls: {
        confirmStrings: Xrm.Navigation.ConfirmStrings,
        confirmOptions?: Xrm.Navigation.DialogSizeOptions,
    }[] = [];
    public errorDialogCalls: {
        errorOptions: Xrm.Navigation.ErrorDialogOptions,
    }[] = [];
    public fileDialogCalls: {
        file: Xrm.Navigation.FileDetails,
        openFileOptions?: Xrm.Navigation.OpenFileOptions,
    }[] = [];
    public formCalls: {
        entityFormOptions: Xrm.Navigation.EntityFormOptions,
        formParameters?: Xrm.Utility.OpenParameters,
    }[] = [];
    public navigateToCalls: {
        pageInput: PageInput,
        navigationOptions?: Xrm.Navigation.NavigationOptions,
    }[] = [];
    public urlCalls: {
        url: string,
        openUrlOptions?: Xrm.Navigation.DialogSizeOptions,
    }[] = [];
    public webResourceCalls: {
        webResourceName: string,
        windowOptions?: WebResourceOptions,
        data?: string,
    }[] = [];

    public navigateTo(
        pageInput: PageInput,
        navigationOptions?: Xrm.Navigation.NavigationOptions
    ): Xrm.Async.PromiseLike<any> {
        let defaultValue: SavedEntityResult | { returnValue: undefined } | undefined = undefined;
        if (navigationOptions?.target === 2) {
            if (pageInput.pageType === "entityrecord" && !pageInput.entityId) {
                defaultValue = { savedEntityReference: [] };
            } else if (pageInput.pageType === "generative") {
                defaultValue = { returnValue: undefined };
            }
        }
        return respond(this.responses.navigateTo,
            () => this.navigateToCalls.push({ pageInput, navigationOptions }), defaultValue);
    }

    public openAlertDialog(alertStrings: Xrm.Navigation.AlertStrings, alertOptions?: Xrm.Navigation.DialogSizeOptions)
            : Xrm.Async.PromiseLike<any> {
        return respond(this.responses.openAlertDialog,
            () => this.alertDialogCalls.push({ alertStrings, alertOptions }), undefined);
    }

    public openConfirmDialog(confirmStrings: Xrm.Navigation.ConfirmStrings, confirmOptions?: Xrm.Navigation.DialogSizeOptions)
            : Xrm.Async.PromiseLike<Xrm.Navigation.ConfirmResult> {
        return respond(this.responses.openConfirmDialog,
            () => this.confirmDialogCalls.push({ confirmStrings, confirmOptions }), { confirmed: true });
    }

    public openErrorDialog(errorOptions: Xrm.Navigation.ErrorDialogOptions): Xrm.Async.PromiseLike<any> {
        return respond(this.responses.openErrorDialog,
            () => this.errorDialogCalls.push({ errorOptions }), undefined);
    }

    public openFile(file: Xrm.Navigation.FileDetails, openFileOptions?: Xrm.Navigation.OpenFileOptions): void {
        this.fileDialogCalls.push({ file, openFileOptions });
    }

    public openForm(entityFormOptions: Xrm.Navigation.EntityFormOptions, formParameters?: Xrm.Utility.OpenParameters) : Xrm.Async.PromiseLike<any> {
        const defaultValue: SavedEntityResult | undefined = entityFormOptions.useQuickCreateForm ? { savedEntityReference: [] } : undefined;
        return respond(this.responses.openForm,
            () => this.formCalls.push({ entityFormOptions, formParameters }), defaultValue);
    }

    public openUrl(url: string, openUrlOptions?: Xrm.Navigation.DialogSizeOptions): void {
        this.urlCalls.push({ url, openUrlOptions });
    }

    public openWebResource(webResourceName: string, windowOptions?: WebResourceOptions, data?: string): void {
        this.webResourceCalls.push({ webResourceName, windowOptions, data });
    }
}

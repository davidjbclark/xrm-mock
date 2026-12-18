import { MockResponse } from "../async/mockresponse";
import { XrmPromiseMock } from "../async/xrmpromise/xrmpromise.mock";

type PageInput = Parameters<Xrm.Navigation["navigateTo"]>[0];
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
        openForm: new MockResponse<{ savedEntityReference: Xrm.LookupValue[] } | void>(),
    };
    private returnValueNotImplemented = "Return value not implemented!";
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
        return respond(this.responses.navigateTo,
            () => this.navigateToCalls.push({ pageInput, navigationOptions }), this.returnValueNotImplemented);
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
        return respond<unknown>(this.responses.openErrorDialog,
            () => this.errorDialogCalls.push({ errorOptions }), this.returnValueNotImplemented);
    }

    public openFile(file: Xrm.Navigation.FileDetails, openFileOptions?: Xrm.Navigation.OpenFileOptions): void {
        this.fileDialogCalls.push({ file, openFileOptions });
    }

    public openForm(entityFormOptions: Xrm.Navigation.EntityFormOptions, formParameters?: Xrm.Utility.OpenParameters) : Xrm.Async.PromiseLike<any> {
        return respond<unknown>(this.responses.openForm,
            () => this.formCalls.push({ entityFormOptions, formParameters }), this.returnValueNotImplemented);
    }

    public openUrl(url: string, openUrlOptions?: Xrm.Navigation.DialogSizeOptions): void {
        this.urlCalls.push({ url, openUrlOptions });
    }

    public openWebResource(webResourceName: string, windowOptions?: WebResourceOptions, data?: string): void {
        this.webResourceCalls.push({ webResourceName, windowOptions, data });
    }
}

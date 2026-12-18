/// <reference types="xrm" />
import { MockResponse } from "../async/mockresponse";
type PageInput = Parameters<Xrm.Navigation["navigateTo"]>[0];
type WebResourceOptions = NonNullable<Parameters<Xrm.Navigation["openWebResource"]>[1]> & {
    openInNewWindow?: boolean;
};
export declare class NavigationStaticMock implements Xrm.Navigation {
    readonly responses: {
        navigateTo: MockResponse<unknown>;
        openAlertDialog: MockResponse<void>;
        openConfirmDialog: MockResponse<Xrm.Navigation.ConfirmResult>;
        openErrorDialog: MockResponse<void>;
        openForm: MockResponse<void | {
            savedEntityReference: Xrm.LookupValue[];
        }>;
    };
    private returnValueNotImplemented;
    alertDialogCalls: {
        alertStrings: Xrm.Navigation.AlertStrings;
        alertOptions?: Xrm.Navigation.DialogSizeOptions;
    }[];
    confirmDialogCalls: {
        confirmStrings: Xrm.Navigation.ConfirmStrings;
        confirmOptions?: Xrm.Navigation.DialogSizeOptions;
    }[];
    errorDialogCalls: {
        errorOptions: Xrm.Navigation.ErrorDialogOptions;
    }[];
    fileDialogCalls: {
        file: Xrm.Navigation.FileDetails;
        openFileOptions?: Xrm.Navigation.OpenFileOptions;
    }[];
    formCalls: {
        entityFormOptions: Xrm.Navigation.EntityFormOptions;
        formParameters?: Xrm.Utility.OpenParameters;
    }[];
    navigateToCalls: {
        pageInput: PageInput;
        navigationOptions?: Xrm.Navigation.NavigationOptions;
    }[];
    urlCalls: {
        url: string;
        openUrlOptions?: Xrm.Navigation.DialogSizeOptions;
    }[];
    webResourceCalls: {
        webResourceName: string;
        windowOptions?: WebResourceOptions;
        data?: string;
    }[];
    navigateTo(pageInput: PageInput, navigationOptions?: Xrm.Navigation.NavigationOptions): Xrm.Async.PromiseLike<any>;
    openAlertDialog(alertStrings: Xrm.Navigation.AlertStrings, alertOptions?: Xrm.Navigation.DialogSizeOptions): Xrm.Async.PromiseLike<any>;
    openConfirmDialog(confirmStrings: Xrm.Navigation.ConfirmStrings, confirmOptions?: Xrm.Navigation.DialogSizeOptions): Xrm.Async.PromiseLike<Xrm.Navigation.ConfirmResult>;
    openErrorDialog(errorOptions: Xrm.Navigation.ErrorDialogOptions): Xrm.Async.PromiseLike<any>;
    openFile(file: Xrm.Navigation.FileDetails, openFileOptions?: Xrm.Navigation.OpenFileOptions): void;
    openForm(entityFormOptions: Xrm.Navigation.EntityFormOptions, formParameters?: Xrm.Utility.OpenParameters): Xrm.Async.PromiseLike<any>;
    openUrl(url: string, openUrlOptions?: Xrm.Navigation.DialogSizeOptions): void;
    openWebResource(webResourceName: string, windowOptions?: WebResourceOptions, data?: string): void;
}
export {};

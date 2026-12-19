/// <reference types="xrm" />
import { FormSelectorMock } from "../controls/formselector/formselector.mock";
type LoadHandler = Xrm.Events.LoadEventHandler | Xrm.Events.LoadEventHandlerAsync;
export declare class UiMock implements Xrm.Ui {
    onLoadHandlers: LoadHandler[];
    loadedHandlers: LoadHandler[];
    process: Xrm.Controls.ProcessControl;
    controls: Xrm.Collection.ItemCollection<Xrm.Controls.Control>;
    footerSection: Xrm.Controls.FooterSection;
    formSelector: FormSelectorMock;
    headerSection: Xrm.Controls.HeaderSection;
    navigation: Xrm.Controls.Navigation;
    tabs: Xrm.Collection.ItemCollection<Xrm.Controls.Tab>;
    quickForms: Xrm.Collection.ItemCollection<Xrm.Controls.QuickFormControl>;
    formNotifications: [{
        message: string;
        level: Xrm.FormNotificationLevel;
        uniqueId: string;
    }];
    constructor(components: IUiComponents);
    setFormNotification(message: string, level: Xrm.FormNotificationLevel, uniqueId: string): boolean;
    clearFormNotification(uniqueId: string): boolean;
    close(): void;
    getFormType(): XrmEnum.FormType;
    getViewPortHeight(): number;
    getViewPortWidth(): number;
    refreshRibbon(): void;
    setFormEntityName(arg: string): void;
    addLoaded(handler: LoadHandler): void;
    removeLoaded(handler: LoadHandler): void;
    addOnLoad(handler: LoadHandler): void;
    removeOnLoad(handler: LoadHandler): void;
    private _getFormNotificationExists;
}
export interface IUiComponents {
    process?: Xrm.Controls.ProcessControl;
    controls?: Xrm.Collection.ItemCollection<Xrm.Controls.Control>;
    footerSection?: Xrm.Controls.FooterSection;
    formSelector?: FormSelectorMock;
    headerSection?: Xrm.Controls.HeaderSection;
    navigation?: Xrm.Controls.Navigation;
    tabs?: Xrm.Collection.ItemCollection<Xrm.Controls.Tab>;
    quickForms?: Xrm.Collection.ItemCollection<Xrm.Controls.QuickFormControl>;
}
export {};

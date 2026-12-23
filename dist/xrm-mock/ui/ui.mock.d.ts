/// <reference types="xrm" />
import { FormSelectorMock } from "../controls/formselector/formselector.mock";
type LoadHandler = Xrm.Events.LoadEventHandler | Xrm.Events.LoadEventHandlerAsync;
export declare class UiMock implements Xrm.Ui {
    closeCalls: number;
    readonly refreshRibbonCalls: (boolean | undefined)[];
    formEntityName: string;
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
    private readonly formTypeOverride;
    private readonly viewPortSize;
    constructor(components: IUiComponents);
    setFormNotification(message: string, level: Xrm.FormNotificationLevel, uniqueId: string): boolean;
    clearFormNotification(uniqueId: string): boolean;
    close(): void;
    getFormType(): XrmEnum.FormType;
    getViewPortHeight(): number;
    getViewPortWidth(): number;
    refreshRibbon(refreshAll?: boolean): void;
    setFormEntityName(arg: string): void;
    addLoaded(handler: LoadHandler): void;
    removeLoaded(handler: LoadHandler): void;
    addOnLoad(handler: LoadHandler): void;
    removeOnLoad(handler: LoadHandler): void;
    private _getFormNotificationExists;
}
export interface IUiComponents {
    formType?: XrmEnum.FormType;
    viewPortHeight?: number;
    viewPortWidth?: number;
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

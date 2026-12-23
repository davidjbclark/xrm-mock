import { removeHandler } from "../../xrm-mock-generator/helpers/array.helper";
import { ItemCollectionMock } from "../collection/itemcollection/itemcollection.mock";
import { FormSelectorMock } from "../controls/formselector/formselector.mock";

type LoadHandler = Xrm.Events.LoadEventHandler | Xrm.Events.LoadEventHandlerAsync;

class HeaderSectionMock implements Xrm.Controls.HeaderSection {
    private bodyVisible = true;
    private commandBarVisible = true;
    private tabNavigatorVisible = true;

    public getBodyVisible(): boolean { return this.bodyVisible; }
    public setBodyVisible(visible: boolean): void { this.bodyVisible = visible; }
    public getCommandBarVisible(): boolean { return this.commandBarVisible; }
    public setCommandBarVisible(visible: boolean): void { this.commandBarVisible = visible; }
    public getTabNavigatorVisible(): boolean { return this.tabNavigatorVisible; }
    public setTabNavigatorVisible(visible: boolean): void { this.tabNavigatorVisible = visible; }
}

class FooterSectionMock implements Xrm.Controls.FooterSection {
    private visible = true;

    public getVisible(): boolean { return this.visible; }
    public setVisible(visible: boolean): void { this.visible = visible; }
}

export class UiMock implements Xrm.Ui {
    public closeCalls = 0;
    public readonly refreshRibbonCalls: (boolean | undefined)[] = [];
    public formEntityName = "";
    public onLoadHandlers: LoadHandler[] = [];
    public loadedHandlers: LoadHandler[] = [];
    public process: Xrm.Controls.ProcessControl;
    public controls: Xrm.Collection.ItemCollection<Xrm.Controls.Control>;
    public footerSection: Xrm.Controls.FooterSection;
    public formSelector: FormSelectorMock;
    public headerSection: Xrm.Controls.HeaderSection;
    public navigation: Xrm.Controls.Navigation;
    public tabs: Xrm.Collection.ItemCollection<Xrm.Controls.Tab>;
    public quickForms: Xrm.Collection.ItemCollection<Xrm.Controls.QuickFormControl>;
    public formNotifications: [{ message: string, level: Xrm.FormNotificationLevel, uniqueId: string }];
    private readonly formTypeOverride: XrmEnum.FormType | undefined;
    private readonly viewPortSize: { height: number; width: number };

    constructor(components: IUiComponents) {
        this.process = components.process;
        this.controls = components.controls || new ItemCollectionMock([]);
        this.footerSection = components.footerSection ?? new FooterSectionMock();
        this.formSelector = components.formSelector;
        this.headerSection = components.headerSection ?? new HeaderSectionMock();
        this.navigation = components.navigation ?? { items: new ItemCollectionMock<Xrm.Controls.NavigationItem>([]) };
        this.tabs = components.tabs ||  new ItemCollectionMock([]);
        this.quickForms = components.quickForms || new ItemCollectionMock([]);
        this.formTypeOverride = components.formType;
        this.viewPortSize = { height: components.viewPortHeight ?? 0, width: components.viewPortWidth ?? 0 };
    }

    public setFormNotification(message: string, level: Xrm.FormNotificationLevel, uniqueId: string): boolean {
        let formNotificationAlreadyExists = false;
        if (this.formNotifications && this.formNotifications.length) {
            formNotificationAlreadyExists = this._getFormNotificationExists(this.formNotifications, uniqueId);
        }

        if (formNotificationAlreadyExists) {
            return false;
        } else {
            if (this.formNotifications && this.formNotifications.length) {
                this.formNotifications.unshift({ message, level, uniqueId });
            } else {
                this.formNotifications = [{ message, level, uniqueId }];
            }
            return true;
        }
    }

    public clearFormNotification(uniqueId: string): boolean {
        if (this.formNotifications && this.formNotifications.length) {
            const matchingNotificationsById = this.formNotifications.filter((item) => {
                return item.uniqueId === uniqueId;
            });

            if (matchingNotificationsById && matchingNotificationsById.length) {
                const index = this.formNotifications.indexOf(matchingNotificationsById[0]);
                this.formNotifications.splice(index, 1);
                return true;
            } else {
                return false;
            }
        }
        return false;
    }

    public close(): void {
        this.closeCalls++;
    }

    public getFormType(): XrmEnum.FormType {
        const forms = this.formSelector?.items.get() ?? [];
        const current = forms.filter((item) => item.currentItem)[0] ?? (forms.length === 1 ? forms[0] : undefined);
        return this.formTypeOverride ?? current?.formType ?? XrmEnum.FormType.Undefined;
    }

    public getViewPortHeight(): number {
        return this.viewPortSize.height;
    }

    public getViewPortWidth(): number {
        return this.viewPortSize.width;
    }

    public refreshRibbon(refreshAll?: boolean): void {
        this.refreshRibbonCalls.push(refreshAll);
    }

    public setFormEntityName(arg: string): void {
        this.formEntityName = arg;
    }

    public addLoaded(handler: LoadHandler): void {
        this.loadedHandlers.push(handler);
    }

    public removeLoaded(handler: LoadHandler): void {
        removeHandler(this.loadedHandlers, handler);
    }

    public addOnLoad(handler: LoadHandler): void {
        this.onLoadHandlers.push(handler);
    }

    public removeOnLoad(handler: LoadHandler): void {
        removeHandler(this.onLoadHandlers, handler);
    }

    private _getFormNotificationExists(notifications: UiMock["formNotifications"], uniqueId: string): boolean {
        const matchingNotificationsById = notifications.filter((item) => {
            return item.uniqueId === uniqueId;
        });
        return matchingNotificationsById && matchingNotificationsById.length ? true : false;
    }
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

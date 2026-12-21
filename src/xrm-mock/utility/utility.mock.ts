import { MockResponse } from "../async/mockresponse";
import { XrmPromiseMock } from "../async/xrmpromise/xrmpromise.mock";

const contexts = new WeakMap<UtilityMock, Xrm.GlobalContext>();

export class UtilityMock implements Xrm.Utility {
    public readonly responses = { lookupObjects: new MockResponse<Xrm.LookupValue[]>() };
    public readonly lookupObjectsCalls: Xrm.LookupOptions[] = [];
    public readonly refreshParentGridCalls: Xrm.LookupValue[] = [];
    public progressIndicatorMessage: string | null = null;
    public pageContext: ReturnType<Xrm.Utility["getPageContext"]>;
    public learningPathAttributeName = "";
    public resourceStrings: Record<string, Record<string, string>> = {};

    constructor(context?: Xrm.GlobalContext, entity?: Xrm.Entity) {
        // Only use the current page when the caller hasn't supplied a context.
        const page = context == null && typeof Xrm !== "undefined" ? Xrm.Page : undefined;
        contexts.set(this, context ?? page?.context);
        const record = entity ?? page?.data?.entity;
        this.pageContext = {
            input: {
                pageType: "entityrecord",
                entityName: record?.getEntityName() ?? "contact",
                entityId: record?.getId(),
            },
        };
    }

    public alertDialog(message: string, onCloseCallback: () => void): void {
        alert(message);
        onCloseCallback();
    }

    public confirmDialog(message: string, yesCloseCallback: () => void, noCloseCallback: () => void): void {
        if (confirm(message)) {
            yesCloseCallback();
        } else {
            noCloseCallback();
        }
    }

    public isActivityType(entityType: string): boolean {
        throw new Error(("is activity type not implemented"));
    }

    public openQuickCreate(entityLogicalName: string, createFromEntity?: Xrm.LookupValue, parameters?: Xrm.Utility.OpenParameters):
        Xrm.Async.PromiseLike<Xrm.Async.OpenQuickCreateSuccessCallbackObject> {
        throw new Error(("open quick create not implemented"));
    }

    public openEntityForm(name: string, id?: string, parameters?: Xrm.Utility.FormOpenParameters,
                          windowOptions?: Xrm.Utility.WindowOptions): void {
        throw new Error(("open entity form not implemented"));
    }

    public openWebResource(webResourceName: string, webResourceData?: string, width?: number, height?: number): Window {
        throw new Error(("open web resource not implemented"));
    }

    public closeProgressIndicator(): void {
        this.progressIndicatorMessage = null;
    }

    public getAllowedStatusTransitions(entityName: string, stateCode: number): Xrm.Async.PromiseLike<any> {
        throw new Error("Method not implemented.");
    }

    public getEntityMetadata(entityName: string, attributes?: string[]): Xrm.Async.PromiseLike<Xrm.Metadata.EntityMetadata> {
        throw new Error("Method not implemented.");
    }

    public getGlobalContext(): Xrm.GlobalContext {
        return contexts.get(this);
    }

    public getResourceString(webResourceName: string, key: string): string {
        if (!Object.prototype.hasOwnProperty.call(this.resourceStrings, webResourceName)) {
            throw new Error(`${webResourceName} does not exist.`);
        }
        const strings = this.resourceStrings[webResourceName];
        return Object.prototype.hasOwnProperty.call(strings, key) ? strings[key] : null;
    }

    public invokeProcessAction(name: string, parameters: Xrm.Collection.Dictionary<any>): Xrm.Async.PromiseLike<any> {
        throw new Error("Method not implemented.");
    }

    public lookupObjects(lookupOptions: Xrm.LookupOptions): Xrm.Async.PromiseLike<Xrm.LookupValue[]> {
        const outcome = this.responses.lookupObjects.take();
        return XrmPromiseMock.delay(() => {
            this.lookupObjectsCalls.push(lookupOptions);
            return outcome ? outcome() : [];
        });
    }

    public refreshParentGrid(lookupOptions: Xrm.LookupValue): void {
        this.refreshParentGridCalls.push(lookupOptions);
    }

    public showProgressIndicator(message: string): void {
        this.progressIndicatorMessage = message;
    }

    public getLearningPathAttributeName(): string {
        return this.learningPathAttributeName;
    }

    public getPageContext(): ReturnType<Xrm.Utility["getPageContext"]> {
        return this.pageContext;
    }
}

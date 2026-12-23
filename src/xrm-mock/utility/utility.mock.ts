import { MockResponse } from "../async/mockresponse";
import { XrmPromiseMock } from "../async/xrmpromise/xrmpromise.mock";
import { UtilityResponse } from "./utilityresponse";

/** Documented result of getEntityMainFormDescriptor, absent from supported Xrm typings. */
export interface MainFormDescriptor {
    Attributes: string[];
    EntityLogicalName: string;
    Id: string;
    Label: string;
    Name: string;
    Sections: string;
    ShowLabel: boolean;
    Visible: boolean;
}

interface UtilityRequests {
    getEntityMetadata: Parameters<Xrm.Utility["getEntityMetadata"]>;
    getEntityMainFormDescriptor: [entityName: string, formId?: string];
    getAllowedStatusTransitions: Parameters<Xrm.Utility["getAllowedStatusTransitions"]>;
    invokeProcessAction: [name: string, parameters?: Parameters<Xrm.Utility["invokeProcessAction"]>[1]];
}

export type UtilityCall = {
    [Method in keyof UtilityRequests]: { method: Method; args: UtilityRequests[Method] };
}[keyof UtilityRequests];

const contexts = new WeakMap<UtilityMock, Xrm.GlobalContext>();

export class UtilityMock implements Xrm.Utility {
    public readonly responses = {
        lookupObjects: new MockResponse<Xrm.LookupValue[]>(),
        getEntityMetadata: new UtilityResponse<UtilityRequests["getEntityMetadata"], Xrm.Metadata.EntityMetadata>(),
        getEntityMainFormDescriptor: new UtilityResponse<UtilityRequests["getEntityMainFormDescriptor"], MainFormDescriptor>(),
        getAllowedStatusTransitions: new UtilityResponse<UtilityRequests["getAllowedStatusTransitions"], number[]>(),
        invokeProcessAction: new UtilityResponse<UtilityRequests["invokeProcessAction"], Record<string, unknown>>(),
    };
    public readonly calls: UtilityCall[] = [];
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

    public getAllowedStatusTransitions(...args: UtilityRequests["getAllowedStatusTransitions"]): Xrm.Async.PromiseLike<number[]> {
        return this.respond(this.responses.getAllowedStatusTransitions.takeFor(...args), { method: "getAllowedStatusTransitions", args });
    }

    public getEntityMetadata(...args: UtilityRequests["getEntityMetadata"]): Xrm.Async.PromiseLike<Xrm.Metadata.EntityMetadata> {
        return this.respond(this.responses.getEntityMetadata.takeFor(...args), { method: "getEntityMetadata", args });
    }

    public getEntityMainFormDescriptor(...args: UtilityRequests["getEntityMainFormDescriptor"]): Xrm.Async.PromiseLike<MainFormDescriptor> {
        return this.respond(this.responses.getEntityMainFormDescriptor.takeFor(...args), { method: "getEntityMainFormDescriptor", args });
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

    public invokeProcessAction<T = any>(...args: UtilityRequests["invokeProcessAction"]): Xrm.Async.PromiseLike<T> {
        // The caller chooses the action's output shape, as in the upstream generic API.
        return this.respond(this.responses.invokeProcessAction.takeFor(...args), { method: "invokeProcessAction", args }) as Xrm.Async.PromiseLike<T>;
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

    private respond<T>(outcome: (() => T) | undefined, call: UtilityCall): Xrm.Async.PromiseLike<T> {
        return XrmPromiseMock.delay(() => {
            this.calls.push(call);
            if (!outcome) {
                throw new Error(`No response configured for Xrm.Utility.${call.method}.`);
            }
            return outcome();
        });
    }
}

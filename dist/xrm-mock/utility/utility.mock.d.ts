/// <reference types="xrm" />
import { MockResponse } from "../async/mockresponse";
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
    [Method in keyof UtilityRequests]: {
        method: Method;
        args: UtilityRequests[Method];
    };
}[keyof UtilityRequests];
export declare class UtilityMock implements Xrm.Utility {
    readonly responses: {
        lookupObjects: MockResponse<Xrm.LookupValue[]>;
        getEntityMetadata: UtilityResponse<[entityName: string, attributes?: string[]], Xrm.Metadata.EntityMetadata>;
        getEntityMainFormDescriptor: UtilityResponse<[entityName: string, formId?: string], MainFormDescriptor>;
        getAllowedStatusTransitions: UtilityResponse<[entityName: string, stateCode: number], number[]>;
        invokeProcessAction: UtilityResponse<[name: string, parameters?: Xrm.Collection.Dictionary<any>], Record<string, unknown>>;
    };
    readonly calls: UtilityCall[];
    readonly lookupObjectsCalls: Xrm.LookupOptions[];
    readonly refreshParentGridCalls: Xrm.LookupValue[];
    progressIndicatorMessage: string | null;
    pageContext: ReturnType<Xrm.Utility["getPageContext"]>;
    learningPathAttributeName: string;
    resourceStrings: Record<string, Record<string, string>>;
    constructor(context?: Xrm.GlobalContext, entity?: Xrm.Entity);
    alertDialog(message: string, onCloseCallback: () => void): void;
    confirmDialog(message: string, yesCloseCallback: () => void, noCloseCallback: () => void): void;
    isActivityType(entityType: string): boolean;
    openQuickCreate(entityLogicalName: string, createFromEntity?: Xrm.LookupValue, parameters?: Xrm.Utility.OpenParameters): Xrm.Async.PromiseLike<Xrm.Async.OpenQuickCreateSuccessCallbackObject>;
    openEntityForm(name: string, id?: string, parameters?: Xrm.Utility.FormOpenParameters, windowOptions?: Xrm.Utility.WindowOptions): void;
    openWebResource(webResourceName: string, webResourceData?: string, width?: number, height?: number): Window;
    closeProgressIndicator(): void;
    getAllowedStatusTransitions(...args: UtilityRequests["getAllowedStatusTransitions"]): Xrm.Async.PromiseLike<number[]>;
    getEntityMetadata(...args: UtilityRequests["getEntityMetadata"]): Xrm.Async.PromiseLike<Xrm.Metadata.EntityMetadata>;
    getEntityMainFormDescriptor(...args: UtilityRequests["getEntityMainFormDescriptor"]): Xrm.Async.PromiseLike<MainFormDescriptor>;
    getGlobalContext(): Xrm.GlobalContext;
    getResourceString(webResourceName: string, key: string): string;
    invokeProcessAction<T = any>(...args: UtilityRequests["invokeProcessAction"]): Xrm.Async.PromiseLike<T>;
    lookupObjects(lookupOptions: Xrm.LookupOptions): Xrm.Async.PromiseLike<Xrm.LookupValue[]>;
    refreshParentGrid(lookupOptions: Xrm.LookupValue): void;
    showProgressIndicator(message: string): void;
    getLearningPathAttributeName(): string;
    getPageContext(): ReturnType<Xrm.Utility["getPageContext"]>;
    private respond;
}
export {};
